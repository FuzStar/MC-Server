<script setup lang="ts">
const route = useRoute()
const slug = String(route.params.slug)

interface NewsItem {
  path: string
  title: string
  description?: string
  date: string
  tag: string
}

const { data: post } = await useAsyncData(`news-${slug}`, () =>
  queryCollection('news').path(`/news/${slug}`).first() as Promise<NewsItem | null>)

if (!post.value)
  throw createError({ statusCode: 404, statusMessage: '动态不存在', fatal: true })

/** 上一篇（更新）/ 下一篇（更早），按时间倒序的邻项 */
const { data: neighbors } = await useAsyncData(`news-neighbors-${slug}`, async () => {
  const all = await queryCollection('news').order('date', 'DESC').all() as NewsItem[]
  const idx = all.findIndex(n => n.path === `/news/${slug}`)
  return {
    newer: idx > 0 ? all[idx - 1] : null,
    older: idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null,
  }
})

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

useSeoMeta({
  title: () => `${post.value?.title} — 暖绒星港`,
  description: () => post.value?.description ?? '',
  ogTitle: () => post.value?.title,
  ogDescription: () => post.value?.description ?? '',
})
</script>

<template>
  <UContainer v-if="post" class="max-w-3xl py-12 md:py-16">
    <NuxtLink to="/news" class="text-sm text-muted no-underline hover:text-primary">
      ← 返回动态列表
    </NuxtLink>

    <div class="mt-8 flex flex-wrap items-center gap-2.5">
      <UBadge :color="tagTone[post.tag] ?? 'neutral'" variant="soft" size="sm">
        {{ post.tag }}
      </UBadge>
      <time class="font-mono text-xs text-muted">{{ formatDate(post.date) }}</time>
    </div>

    <h1 class="mb-0 mt-4 font-serif text-3xl font-medium md:text-4xl">
      {{ post.title }}
    </h1>
    <p v-if="post.description" class="mb-0 mt-4 leading-relaxed text-muted">
      {{ post.description }}
    </p>

    <div class="prose-news prose-doc mt-8">
      <ContentRenderer :value="post" />
    </div>

    <!-- 上一篇 / 下一篇 -->
    <nav class="mt-14 grid gap-3 border-t border-default pt-8 sm:grid-cols-2">
      <NuxtLink
        v-if="neighbors?.newer"
        :to="`/news/${neighbors.newer.path.replace(/^\/news\//, '')}`"
        class="rounded-xl border border-default p-4 no-underline transition-colors hover:border-primary"
      >
        <p class="m-0 text-xs text-muted">较新的一篇</p>
        <p class="mb-0 mt-1.5 text-sm font-medium text-default">
          {{ neighbors.newer.title }}
        </p>
      </NuxtLink>
      <span v-else class="hidden sm:block" />
      <NuxtLink
        v-if="neighbors?.older"
        :to="`/news/${neighbors.older.path.replace(/^\/news\//, '')}`"
        class="rounded-xl border border-default p-4 text-right no-underline transition-colors hover:border-primary sm:col-start-2"
      >
        <p class="m-0 text-xs text-muted">较早的一篇</p>
        <p class="mb-0 mt-1.5 text-sm font-medium text-default">
          {{ neighbors.older.title }}
        </p>
      </NuxtLink>
    </nav>
  </UContainer>
</template>
