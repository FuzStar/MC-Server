import 'dotenv/config'
import express from 'express'
import mariadb from 'mariadb'

const PORT = Number(process.env.PORT || 3300)
const CACHE_TTL = (Number(process.env.CACHE_TTL) || 15) * 1000
const RATE_LIMIT = Number(process.env.RATE_LIMIT) || 60

const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean)

const pool = mariadb.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 5,
})

const app = express()
app.disable('x-powered-by')

// ---- CORS ----
app.use((req, res, next) => {
  const origin = req.headers.origin
  if (allowedOrigins.length === 0) {
    res.setHeader('Access-Control-Allow-Origin', '*')
  }
  else if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET')
  res.setHeader('Cache-Control', 'no-store')
  next()
})

// ---- 简易限流（每 IP 每分钟 RATE_LIMIT 次）----
const hits = new Map()
setInterval(() => hits.clear(), 60_000).unref()
app.use((req, res, next) => {
  const ip = req.ip || req.socket.remoteAddress || '?'
  const count = (hits.get(ip) || 0) + 1
  hits.set(ip, count)
  if (count > RATE_LIMIT)
    return res.status(429).json({ error: '请求太频繁，稍后再试' })
  next()
})

// ---- 60s 内存缓存 ----
const cache = new Map()
function cached(key, producer) {
  const hit = cache.get(key)
  const now = Date.now()
  if (hit && now - hit.at < CACHE_TTL)
    return Promise.resolve(hit.data)
  return producer().then((data) => {
    cache.set(key, { at: now, data })
    return data
  })
}

// ---- 工具：剥离 MC 颜色码，压平空白 ----
function clean(str, max = 200) {
  if (!str)
    return ''
  return str
    .replace(/[§&][0-9a-fk-or]/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

/** 每条记录里的公开字段（绝不带出 ip、silent、执行细节） */
function publicBan(row, now = Date.now()) {
  const permanent = Number(row.until) === 0
  /** LiteBans 只有手动解封才把 active 置 0，临时封禁到期后 active 仍为 1，需按时间动态判定 */
  const expiredTemp = !permanent && Number(row.until) <= now
  return {
    uuid: row.uuid,
    name: row.name || null,
    type: permanent ? 'PERMANENT_BAN' : 'TEMP_BAN',
    duration: permanent ? '永久' : `${Math.round((row.until - row.time) / 60000)} 分钟`,
    reason: clean(row.reason),
    banned_by: clean(row.banned_by_name) || null,
    time: Number(row.time),
    until: permanent ? null : Number(row.until),
    active: Number(row.active) === 1 && !expiredTemp,
    expired: expiredTemp,
    removed_by: row.removed_by_name ? clean(row.removed_by_name) : null,
    server: clean(row.server_scope) || null,
  }
}

const NAME_SUBQUERY = `(SELECT h.name FROM litebans_history h WHERE h.uuid = b.uuid ORDER BY h.id DESC LIMIT 1) AS name`

async function query(sql, params) {
  const conn = await pool.getConnection()
  try {
    return await conn.query(sql, params)
  }
  finally {
    conn.release()
  }
}

// ---- GET /api/bans/stats ----
app.get('/api/bans/stats', async (_req, res) => {
  try {
    const data = await cached('stats', async () => {
      const now = Date.now()
      const [r1, r2, r3, r4, r5] = await Promise.all([
        query(`SELECT COUNT(*) n FROM litebans_bans WHERE active = 1 AND (until = 0 OR until > ?)`, [now]),
        query(`SELECT COUNT(*) n FROM litebans_bans`),
        query(`SELECT COUNT(*) n FROM litebans_mutes WHERE active = 1 AND (until = 0 OR until > ?)`, [now]).catch(() => [{ n: 0 }]),
        query(`SELECT COUNT(*) n FROM litebans_warnings WHERE active = 1 AND (until = 0 OR until > ?)`, [now]).catch(() => [{ n: 0 }]),
        query(`SELECT COUNT(*) n FROM litebans_kicks`).catch(() => [{ n: 0 }]),
      ])
      return {
        active_bans: Number(r1[0]?.n ?? 0),
        /** 已解除 = 总数 - 真实生效中（含到期未清理的临时封禁） */
        lifted_bans: Number(r2[0]?.n ?? 0) - Number(r1[0]?.n ?? 0),
        active_mutes: Number(r3[0]?.n ?? 0),
        active_warnings: Number(r4[0]?.n ?? 0),
        kicks: Number(r5[0]?.n ?? 0),
      }
    })
    res.json(data)
  }
  catch (err) {
    console.error('[stats]', err.message)
    res.status(500).json({ error: '数据库查询失败' })
  }
})

// ---- GET /api/bans?page=1&limit=10&status=active|lifted|all ----
app.get('/api/bans', async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10))
    const status = ['active', 'lifted', 'all'].includes(req.query.status)
      ? req.query.status
      : 'active'

    const data = await cached(`bans:${page}:${limit}:${status}`, async () => {
      const now = Date.now()
      const where = status === 'active'
        ? 'WHERE b.active = 1 AND (b.until = 0 OR b.until > ?)'
        : status === 'lifted'
          ? 'WHERE b.active = 0 OR (b.active = 1 AND b.until > 0 AND b.until <= ?)'
          : ''
      const rows = await query(
        `SELECT b.uuid, b.reason, b.banned_by_name, b.removed_by_name, b.time, b.until, b.active, b.server_scope,
                ${NAME_SUBQUERY}
         FROM litebans_bans b ${where}
         ORDER BY b.time DESC
         LIMIT ? OFFSET ?`,
        status === 'all' ? [limit, (page - 1) * limit] : [now, limit, (page - 1) * limit],
      )
      const totalRows = await query(
        `SELECT COUNT(*) n FROM litebans_bans b ${where}`,
        status === 'all' ? [] : [now],
      )
      const total = Number(totalRows[0]?.n ?? 0)
      return {
        page,
        limit,
        total,
        bans: rows.map(r => publicBan(r)),
      }
    })
    res.json(data)
  }
  catch (err) {
    console.error('[bans]', err.message)
    res.status(500).json({ error: '数据库查询失败' })
  }
})

// ---- GET /api/bans/check/:name ----
app.get('/api/bans/check/:name', async (req, res) => {
  try {
    const name = String(req.query.name || req.params.name || '').trim().slice(0, 16)
    if (!/^[0-9A-Za-z_]{2,16}$/.test(name))
      return res.status(400).json({ error: '请输入合法的玩家名（2-16 位字母数字下划线）' })

    const data = await cached(`check:${name.toLowerCase()}`, async () => {
      const [hit] = await query(
        `SELECT uuid FROM litebans_history WHERE LOWER(name) = ? ORDER BY id DESC LIMIT 1`,
        [name.toLowerCase()],
      )
      if (!hit)
        return { name, found: false, bans: [] }

      const rows = await query(
        `SELECT b.uuid, b.reason, b.banned_by_name, b.removed_by_name, b.time, b.until, b.active, b.server_scope,
                ? AS name
         FROM litebans_bans b
         WHERE b.uuid = ?
         ORDER BY b.time DESC
         LIMIT 20`,
        [name, hit.uuid],
      )
      return { name, found: true, bans: rows.map(r => publicBan(r)) }
    })
    res.json(data)
  }
  catch (err) {
    console.error('[check]', err.message)
    res.status(500).json({ error: '数据库查询失败' })
  }
})

// ---- GET /health ----
app.get('/health', async (_req, res) => {
  try {
    await query('SELECT 1')
    res.json({ ok: true })
  }
  catch {
    res.status(503).json({ ok: false })
  }
})

app.listen(PORT, () => {
  console.log(`[ban-api] listening on :${PORT}, cors=${allowedOrigins.length ? allowedOrigins.join(',') : '*'}, ttl=${CACHE_TTL / 1000}s`)
})
