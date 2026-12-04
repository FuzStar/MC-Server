/**
 * 构建期拉取爱发电赞助者名单，写入 public/afdian-sponsors.json（SSG 静态文件）。
 *
 * 需要环境变量（来自 .env 或 CI secrets，绝不写入仓库）：
 *   AFDIAN_USER_ID - 开发者后台 https://afdian.com/dashboard/dev 获取
 *   AFDIAN_TOKEN   - 同上，泄露请立即在后台重置
 *
 * 未配置或拉取失败时不阻塞构建：写入 enabled:false，页面回退为手动名单。
 * 接口文档: https://guide.afdian.com/creator/developer (query-sponsor)
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// 读取凭据：优先 process.env（CI），其次手解 .env（本地构建）
function loadEnv() {
  const env = { ...process.env }
  const envFile = resolve(root, '.env')
  if (existsSync(envFile)) {
    for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (m && !(m[1] in env)) env[m[1]] = m[2]
    }
  }
  return env
}

const userId = loadEnv().AFDIAN_USER_ID
const token = loadEnv().AFDIAN_TOKEN
const outPath = resolve(root, 'public/afdian-sponsors.json')

/** sign = md5(token + "params" + params + "ts" + ts + "user_id" + user_id) */
function sign(params, ts) {
  return createHash('md5')
    .update(`${token}params${params}ts${ts}user_id${userId}`)
    .digest('hex')
}

async function fetchAllSponsors() {
  const list = []
  for (let page = 1; page <= 50; page++) {
    const params = JSON.stringify({ page })
    const ts = Math.floor(Date.now() / 1000)
    const res = await (
      await fetch('https://afdian.com/api/open/query-sponsor', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ user_id: userId, params, ts, sign: sign(params, ts) }),
      })
    ).json()
    if (res.ec !== 200) throw new Error(`afdian ec=${res.ec} em=${res.em}`)
    for (const item of res.data?.list ?? []) {
      if (!item.user?.name) continue
      list.push({
        name: String(item.user.name),
        avatar: item.user.avatar || undefined,
        amount: String(item.all_sum_amount ?? '0.00'),
        plan: item.current_plan?.name || undefined,
      })
    }
    const totalPage = Number(res.data?.total_page ?? 1)
    if (page >= totalPage) break
  }
  // 累计金额倒序，并列时按名字稳定排序
  list.sort(
    (a, b) =>
      Number(b.amount) - Number(a.amount) || a.name.localeCompare(b.name, 'zh'),
  )
  return list
}

let payload
try {
  if (!userId || !token) throw new Error('AFDIAN_USER_ID / AFDIAN_TOKEN 未配置')
  const list = await fetchAllSponsors()
  payload = { enabled: true, fetched_at: new Date().toISOString(), list }
  console.log(`[afdian] 拉取成功：${list.length} 位赞助者`)
} catch (err) {
  // 已有名单快照（仓库内提交）时保留不动，避免 CI 无凭据时覆盖为空
  if (existsSync(outPath)) {
    console.warn(`[afdian] 跳过名单拉取（${err.message}），沿用已有名单快照`)
    process.exit(0)
  }
  payload = { enabled: false, fetched_at: new Date().toISOString(), list: [] }
  console.warn(`[afdian] 跳过名单拉取（${err.message}），页面回退为手动名单`)
}

mkdirSync(dirname(outPath), { recursive: true })
writeFileSync(outPath, JSON.stringify(payload, null, 2))
console.log(`[afdian] 已写入 ${outPath}`)
