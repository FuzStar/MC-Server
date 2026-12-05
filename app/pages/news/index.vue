<script setup lang="ts">
useSeoMeta({
  title: '动态 — 暖绒星港',
  description: '暖绒星港的最新公告、更新与活动记录。',
})

interface NewsItem {
  path: string
  title: string
  description?: string
  date: string
  tag: string
}

const { data: news } = await useAsyncData('news-list', () =>
  queryCollection('news').order('date', 'DESC').all() as Promise<NewsItem[]>)

const slugOf = (path: string) => path.replace(/^\/news\//, '')

function formatDate(date: string) {
  const d = new Date(date)
  return Number.isNaN(d.getTime())
    ? date
    : d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

const tagTone: Record<string, 'primary' | 'secondary' | 'warning' | 'neutral'> = {
  公告: 'primary',
  更新: 'secondary',
  活动: 'warning',
}
</script>

<template>
  <UContainer class="max-w-3xl py-12 md:py-16">
    <p class="mb-2 mt-0 text-sm text-muted">星港动态</p>
    <h1 class="m-0 font-serif text-3xl font-medium md:text-4xl">
      这里发生的事，都有记录。
    </h1>
    <p class="mt-4 mb-0 leading-relaxed text-muted">
      服务器更新、活动通知、社区大事——按时间倒序摆在这里，不用翻群公告。
    </p>

    <div v-if="news?.length" class="mt-12">
      <article
        v-for="item in news"
        :key="item.path"
        class="group relative -mx-3 rounded-2xl border-l-2 border-default py-6 pl-8 pr-3 transition-colors first:pt-0 hover:border-primary hover:bg-elevated/60"
      >
        <!-- 时间线节点 -->
        <span
          class="absolute left-[-6.5px] top-8 size-3 rounded-full border-2 border-primary bg-default transition-colors first:top-2 group-hover:bg-primary"
        />
        <NuxtLink :to="`/news/${slugOf(item.path)}`" class="block no-underline">
          <div class="flex flex-wrap items-center gap-2.5">
            <UBadge :color="tagTone[item.tag] ?? 'neutral'" variant="soft" size="sm">
              {{ item.tag }}
            </UBadge>
            <time class="font-mono text-xs text-muted">{{ formatDate(item.date) }}</time>
          </div>
          <h2 class="mb-1 mt-3 text-lg font-medium text-default transition-colors group-hover:text-highlighted">
            {{ item.title }}
          </h2>
          <p v-if="item.description" class="mb-0 text-sm leading-relaxed text-muted">
            {{ item.description }}
          </p>
          <span class="mt-3 inline-flex items-center gap-1 text-xs text-primary opacity-0 transition-opacity group-hover:opacity-100">
            阅读全文
            <UIcon name="i-lucide-arrow-right" class="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </NuxtLink>
      </article>
    </div>

    <div v-else class="mt-12 rounded-xl bg-muted p-8 text-center">
      <p class="m-0 font-serif text-lg text-muted">还没有任何动态。</p>
      <p class="mb-0 mt-2 text-sm text-muted">往 content/news/ 里加一个 Markdown 文件就是一条动态。</p>
    </div>
  </UContainer>
</template>
