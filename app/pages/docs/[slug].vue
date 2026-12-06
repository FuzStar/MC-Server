<script setup lang="ts">
import { docSectionOrder } from '~/data/docs'
import { site } from '~/data/site.config'

const route = useRoute()

const [{ data: doc }, { data: all }] = await Promise.all([
  useAsyncData(`doc-${route.params.slug}`, () =>
    queryCollection('docs').path(route.path).first(),
  ),
  useAsyncData('docs-nav', () => queryCollection('docs').order('order', 'ASC').all()),
])

if (!doc.value) {
  throw createError({ statusCode: 404, statusMessage: '文档不存在', fatal: true })
}

/** 侧边栏分组（与文档中心同一套分组顺序） */
const grouped = computed(() => {
  const map = new Map<string, { path: string, title: string, order: number }[]>()
  for (const item of all.value ?? []) {
    const list = map.get(item.section) ?? []
    list.push({ path: item.path, title: item.title, order: item.order ?? 99 })
    map.set(item.section, list)
  }
  return [...map.entries()].sort(
    (a, b) => docSectionOrder.indexOf(a[0]) - docSectionOrder.indexOf(b[0]),
  )
})

/** 上一篇 / 下一篇（按全局排序，无视分组） */
const sorted = computed(() =>
  [...(all.value ?? [])].sort((a, b) => a.order - b.order),
)
const index = computed(() => sorted.value.findIndex(d => d.path === route.path))
const prev = computed(() => (index.value > 0 ? sorted.value[index.value - 1] : undefined))
const next = computed(() =>
  index.value >= 0 && index.value < sorted.value.length - 1
    ? sorted.value[index.value + 1]
    : undefined,
)

useSeoMeta({
  title: () => `${doc.value?.title} — 暖绒星港`,
  description: () => doc.value?.description ?? '',
})
</script>

<template>
  <UContainer class="py-12 md:py-16">
    <div class="flex items-center gap-2 text-sm lg:hidden">
      <UButton
        to="/docs"
        label="文档中心"
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-arrow-left"
      />
      <span class="text-muted">{{ doc?.section }}</span>
    </div>

    <div class="mt-4 flex items-start gap-10 lg:mt-0">
      <!-- 侧边栏 -->
      <aside class="sticky top-24 hidden w-56 shrink-0 lg:block">
        <nav class="flex flex-col gap-5">
          <div v-for="[section, items] in grouped" :key="section">
            <p class="mb-2 mt-0 text-xs font-medium tracking-wide text-muted">
              {{ section }}
            </p>
            <NuxtLink
              v-for="item in [...items].sort((a, b) => a.order - b.order)"
              :key="item.path"
              :to="item.path"
              class="block rounded-md px-2.5 py-1.5 text-sm no-underline transition-colors"
              :class="
                item.path === route.path
                  ? 'bg-primary/10 font-medium text-primary'
                  : 'text-muted hover:bg-elevated hover:text-default'
              "
            >
              {{ item.title }}
            </NuxtLink>
          </div>
        </nav>
      </aside>

      <!-- 正文 -->
      <div class="min-w-0 flex-1">
        <p class="mb-2 mt-0 font-mono text-xs text-muted">{{ doc?.section }}</p>
        <h1 class="m-0 font-serif text-3xl font-medium md:text-4xl">
          {{ doc?.title }}
        </h1>
        <p v-if="doc?.description" class="mt-3 mb-0 leading-relaxed text-muted">
          {{ doc.description }}
        </p>

        <ContentRenderer
          v-if="doc"
          :value="doc"
          class="prose-doc mt-10"
        />

        <!-- 上一篇 / 下一篇 -->
        <div class="mt-14 grid gap-3 border-t border-default pt-8 sm:grid-cols-2">
          <NuxtLink
            v-if="prev"
            :to="prev.path"
            class="lift rounded-xl border border-default bg-elevated p-4 no-underline"
          >
            <p class="m-0 text-xs text-muted">← 上一篇</p>
            <p class="mb-0 mt-1 text-sm font-medium text-default">{{ prev.title }}</p>
          </NuxtLink>
          <span v-else />
          <NuxtLink
            v-if="next"
            :to="next.path"
            class="lift rounded-xl border border-default bg-elevated p-4 text-right no-underline"
          >
            <p class="m-0 text-xs text-muted">下一篇 →</p>
            <p class="mb-0 mt-1 text-sm font-medium text-default">{{ next.title }}</p>
          </NuxtLink>
        </div>

        <p class="mt-10 mb-0 text-sm text-muted">
          发现内容过时或有遗漏？在
          <a
            :href="site.qq.joinUrl"
            target="_blank"
            rel="noopener"
            class="text-primary underline underline-offset-2"
          >
            QQ 群
          </a>
          里说一声，文档由玩家共同维护。
        </p>
      </div>
    </div>
  </UContainer>
</template>
