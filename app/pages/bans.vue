<script setup lang="ts">
import { site } from '~/data/site.config'

useSeoMeta({
  title: '封禁公示 — 暖绒星港',
})

interface BanRecord {
  uuid: string
  name: string | null
  type: string
  duration: string
  reason: string
  banned_by: string | null
  time: number
  until: number | null
  active: boolean
  expired?: boolean
  removed_by: string | null
  server: string | null
}

interface BanStats {
  active_bans: number
  lifted_bans: number
  active_mutes: number
  active_warnings: number
  kicks: number
}

const ready = computed(() => site.banApi.enabled && Boolean(site.banApi.base))
const api = computed(() => site.banApi.base.replace(/\/$/, ''))

const stats = ref<BanStats | null>(null)
const bans = ref<BanRecord[]>([])
const listState = ref<'loading' | 'ok' | 'error'>('loading')
const listPage = ref(1)
const listTotal = ref(0)

/** 最近一次成功拉取的时间，用于展示「最后更新」 */
const lastUpdated = ref<Date | null>(null)

/** 30 秒自动刷新 */
const REFRESH_MS = 30_000
let refreshTimer: ReturnType<typeof setInterval> | null = null

async function loadList(page = 1, silent = false) {
  if (!silent)
    listState.value = 'loading'
  try {
    const res = await fetch(`${api.value}/api/bans?page=${page}&limit=10`, { cache: 'no-store' })
    const data = await res.json()
    bans.value = data.bans ?? []
    listTotal.value = data.total ?? 0
    listPage.value = data.page ?? page
    listState.value = 'ok'
    lastUpdated.value = new Date()
  }
  catch {
    if (!silent)
      listState.value = 'error'
  }
}

async function loadStats() {
  try {
    const res = await fetch(`${api.value}/api/bans/stats`, { cache: 'no-store' })
    stats.value = await res.json()
    lastUpdated.value = new Date()
  }
  catch {
    stats.value = null
  }
}

function refresh(silent = true) {
  loadStats()
  loadList(listPage.value, silent)
}

onMounted(() => {
  if (!ready.value)
    return
  refresh(false)
  refreshTimer = setInterval(() => refresh(true), REFRESH_MS)
})

onUnmounted(() => {
  if (refreshTimer)
    clearInterval(refreshTimer)
})

// 玩家查询
const playerName = ref('')
const checkResult = ref<BanRecord[] | null>(null)
const checkState = ref<'idle' | 'loading' | 'done' | 'error'>('idle')
const checkError = ref('')

async function checkPlayer() {
  const name = playerName.value.trim()
  if (!name)
    return
  checkState.value = 'loading'
  checkError.value = ''
  try {
    const res = await fetch(`${api.value}/api/bans/check/${encodeURIComponent(name)}`, { cache: 'no-store' })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(data.error || '查询失败')
    }
    const data = await res.json()
    checkResult.value = data.bans ?? []
    checkState.value = 'done'
  }
  catch (err: unknown) {
    checkError.value = err instanceof Error ? err.message : '查询失败'
    checkState.value = 'error'
  }
}

function formatTime(ms: number) {
  return new Date(ms).toLocaleString('zh-CN', { dateStyle: 'medium', timeStyle: 'short' })
}

const typeLabel: Record<string, string> = {
  PERMANENT_BAN: '永久封禁',
  TEMP_BAN: '限时封禁',
}
</script>

<template>
  <UContainer class="max-w-3xl py-12 md:py-16">
    <p class="mb-2 mt-0 font-mono text-xs text-muted">封禁公示</p>
    <h1 class="m-0 font-serif text-3xl font-medium md:text-4xl">
      处罚记录，摊开给你看
    </h1>
    <p class="mt-4 mb-0 leading-relaxed text-muted">
      所有处罚直接读自服务器处罚数据库，包括被封禁的玩家、原因与期限。投诉与申诉请走 QQ 群找管理组。
    </p>

    <UAlert
      v-if="!ready"
      class="mt-8"
      icon="i-lucide-plug"
      color="neutral"
      variant="subtle"
      title="公示接口部署后自动生效"
      description="在 site.config.ts 中填入 banApi.base（services/ban-api 部署地址），本页会自动开始拉取数据。"
    />

    <template v-else>
      <!-- 统计 -->
      <div v-if="stats" class="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div
          v-for="card in [
            { label: '生效中封禁', value: stats.active_bans, tone: true },
            { label: '已解除封禁', value: stats.lifted_bans },
            { label: '生效中禁言', value: stats.active_mutes },
            { label: '警告记录', value: stats.active_warnings },
          ]"
          :key="card.label"
          class="rounded-xl p-4"
          :class="card.tone && card.value > 0 ? 'bg-primary/10' : 'bg-muted'"
        >
          <p class="m-0 text-xs text-muted">{{ card.label }}</p>
          <p class="mb-0 mt-1 font-mono text-2xl font-medium">{{ card.value }}</p>
        </div>
      </div>

      <!-- 封禁列表 -->
      <section class="mt-12">
        <SectionTitle title="处罚记录" />

        <div class="mb-4 flex items-center justify-between text-xs text-muted">
          <span>
            <template v-if="lastUpdated">
              最后更新 {{ lastUpdated.toLocaleTimeString('zh-CN', { hour12: false }) }} · {{ REFRESH_MS / 1000 }} 秒自动刷新
            </template>
            <template v-else>
              每 {{ REFRESH_MS / 1000 }} 秒自动刷新
            </template>
          </span>
          <UButton
            label="刷新"
            icon="i-lucide-refresh-cw"
            color="neutral"
            variant="ghost"
            size="xs"
            :loading="listState === 'loading'"
            @click="refresh(false)"
          />
        </div>

        <div v-if="listState === 'loading'" class="py-8 text-center text-sm text-muted">
          拉取中……
        </div>
        <div v-else-if="listState === 'error'" class="py-8 text-center text-sm text-muted">
          暂时连不上公示接口，稍后再来看看。
        </div>

        <div v-else-if="bans.length" class="flex flex-col gap-3">
          <div
            v-for="ban in bans"
            :key="`${ban.uuid}-${ban.time}`"
            class="rounded-xl border border-default p-5"
          >
            <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="text-base font-medium">{{ ban.name || '未知玩家' }}</span>
                <UBadge :color="ban.active ? 'error' : 'neutral'" variant="soft" size="sm">
                  {{ ban.active ? (typeLabel[ban.type] ?? ban.type) : ban.expired ? '已到期' : '已解除' }}
                </UBadge>
                <UBadge v-if="ban.duration !== '永久'" color="neutral" variant="outline" size="sm">
                  {{ ban.duration }}
                </UBadge>
              </div>
              <span class="font-mono text-xs text-muted">{{ formatTime(ban.time) }}</span>
            </div>
            <p class="m-0 text-sm leading-relaxed text-muted">
              {{ ban.reason || '未填写原因' }}
            </p>
            <p class="m-0 mt-2 text-xs text-muted">
              处理人：{{ ban.banned_by || '—' }}
              <template v-if="ban.removed_by"> · 解除人：{{ ban.removed_by }}</template>
              <template v-if="ban.until"> · 到期：{{ formatTime(ban.until) }}</template>
            </p>
          </div>

          <!-- 分页 -->
          <div
            v-if="listTotal > bans.length || listPage > 1"
            class="mt-2 flex items-center justify-between text-sm"
          >
            <UButton
              :disabled="listPage <= 1"
              label="上一页"
              color="neutral"
              variant="outline"
              size="sm"
              icon="i-lucide-arrow-left"
              @click="loadList(listPage - 1)"
            />
            <span class="text-muted">第 {{ listPage }} 页 · 共 {{ listTotal }} 条</span>
            <UButton
              :disabled="listPage * 10 >= listTotal"
              label="下一页"
              color="neutral"
              variant="outline"
              size="sm"
              trailing-icon="i-lucide-arrow-right"
              @click="loadList(listPage + 1)"
            />
          </div>
        </div>

        <div v-else class="rounded-xl bg-muted p-8 text-center">
          <p class="m-0 font-serif text-lg text-muted">星港目前风平浪静。</p>
          <p class="mb-0 mt-2 text-sm text-muted">没有正在生效的封禁记录。</p>
        </div>
      </section>

      <!-- 玩家查询 -->
      <section class="mt-12">
        <SectionTitle title="查询某个玩家" />
        <div class="flex gap-2">
          <UInput
            v-model="playerName"
            placeholder="输入玩家名，如 Notch"
            icon="i-lucide-search"
            class="flex-1"
            @keydown.enter="checkPlayer"
          />
          <UButton
            label="查询"
            color="primary"
            variant="solid"
            :loading="checkState === 'loading'"
            @click="checkPlayer"
          />
        </div>

        <UAlert
          v-if="checkState === 'error'"
          class="mt-4"
          icon="i-lucide-circle-alert"
          color="warning"
          variant="soft"
          :description="checkError"
        />

        <div v-if="checkState === 'done'" class="mt-4">
          <p v-if="!checkResult?.length" class="m-0 text-sm text-muted">
            <span class="text-highlighted">{{ playerName.trim() }}</span>
            没有处罚记录——是干净的好孩子。
          </p>
          <div v-else class="flex flex-col gap-2">
            <div
              v-for="ban in checkResult"
              :key="`${ban.uuid}-${ban.time}`"
              class="rounded-xl border border-default p-4 text-sm"
            >
              <span class="font-medium">{{ ban.active ? '生效中' : ban.expired ? '已到期' : '已解除' }}</span>
              <span class="text-muted"> · {{ typeLabel[ban.type] ?? ban.type }} · {{ formatTime(ban.time) }}</span>
              <p class="m-0 mt-1 text-muted">{{ ban.reason || '未填写原因' }}</p>
            </div>
          </div>
        </div>
      </section>
    </template>
  </UContainer>
</template>
