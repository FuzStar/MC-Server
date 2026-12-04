<script setup lang="ts">
import { servers } from '~/data/servers'
import { site } from '~/data/site.config'

type StatusState = 'loading' | 'online' | 'offline'

interface StatusInfo {
  state: StatusState
  players?: string
  ping?: number
}

const statuses = useState<Record<string, StatusInfo | undefined>>(
  'server-statuses',
  () => ({}),
)

onMounted(async () => {
  if (!site.status.enabled)
    return

  await Promise.all(servers.map(async (server) => {
    const query = site.status.queries?.[server.id]
    if (!query)
      return

    try {
      const suffix = query.type === 'bedrock' ? ':bedrock' : ''
      const res = await fetch(
        `${site.status.apiBase}/direct/${query.host}:${query.port}${suffix}`,
      )
      const data = await res.json()
      if (data.online) {
        statuses.value[server.id] = {
          state: 'online',
          players: `${data.players?.online ?? 0} / ${data.players?.max ?? 0}`,
          ping: typeof data.ping === 'number' ? Math.round(data.ping) : undefined,
        }
      }
      else {
        statuses.value[server.id] = { state: 'offline' }
      }
    }
    catch {
      statuses.value[server.id] = { state: 'offline' }
    }
  }))
})

function statusOf(id: string): StatusInfo | undefined {
  return statuses.value[id]
}

function label(id: string) {
  const s = statusOf(id)
  if (!s || s.state === 'loading')
    return '查询中'
  if (s.state === 'online')
    return '在线'
  return '未响应'
}
</script>

<template>
  <div class="rounded-xl bg-elevated p-5">
    <p class="mb-3 mt-0 text-sm text-muted">今晚的星港</p>

    <div
      v-for="server in servers"
      :key="server.id"
      class="flex items-center justify-between border-b border-default py-2.5 last:border-0"
    >
      <div>
        <p class="m-0 text-sm font-medium">{{ server.name }}</p>
        <p class="m-0 font-mono text-xs text-muted">{{ server.address }}</p>
      </div>
      <div class="text-right">
        <UBadge
          :color="statusOf(server.id)?.state === 'online' ? 'success' : 'neutral'"
          variant="soft"
          size="sm"
        >
          {{ label(server.id) }}
        </UBadge>
        <p
          v-if="statusOf(server.id)?.players"
          class="m-0 mt-1 font-mono text-xs text-muted"
        >
          {{ statusOf(server.id)!.players }}
          <span v-if="statusOf(server.id)!.ping !== undefined">· {{ statusOf(server.id)!.ping }}ms</span>
        </p>
      </div>
    </div>

    <p class="mb-0 mt-3 text-xs text-muted">
      数据来自星港测速节点，偶尔打盹属于正常现象。
    </p>
  </div>
</template>
