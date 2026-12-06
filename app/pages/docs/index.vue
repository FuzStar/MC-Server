<script setup lang="ts">
import { docSectionOrder } from '~/data/docs'

const { data: docs } = await useAsyncData('docs-index', () =>
  queryCollection('docs').order('order', 'ASC').all(),
)

/** 按 section 分组，组间按 docSectionOrder 排序 */
const grouped = computed(() => {
  const map = new Map<string, { path: string, title: string, description?: string, order: number }[]>()
  for (const doc of docs.value ?? []) {
    const list = map.get(doc.section) ?? []
    list.push({
      path: doc.path,
      title: doc.title,
      description: doc.description,
      order: doc.order ?? 99,
    })
    map.set(doc.section, list)
  }
  return [...map.entries()].sort(
    (a, b) => docSectionOrder.indexOf(a[0]) - docSectionOrder.indexOf(b[0]),
  )
})

useSeoMeta({
  title: '文档中心 — 暖绒星港',
  description: '新手入门、各服玩法指南与常见问题。',
})
</script>

<template>
  <UContainer class="max-w-3xl py-12 md:py-16">
    <p class="mb-2 mt-0 font-mono text-xs text-muted">文档</p>
    <h1 class="m-0 font-serif text-3xl font-medium md:text-4xl">
      文档中心
    </h1>
    <p class="mt-4 mb-0 leading-relaxed text-muted">
      从进服到玩深，星港的说明书都在这里。写文档的人也是玩家，欢迎在群里提意见。
    </p>

    <section
      v-for="[section, items] in grouped"
      :key="section"
      class="mt-12"
    >
      <div class="mb-5 flex items-baseline gap-4">
        <h2 class="m-0 text-xl font-medium">{{ section }}</h2>
        <span class="h-px flex-1 bg-border" />
      </div>
      <div class="grid gap-3 sm:grid-cols-2">
        <NuxtLink
          v-for="doc in [...items].sort((a, b) => a.order - b.order)"
          :key="doc.path"
          :to="doc.path"
          class="lift group rounded-2xl border border-default bg-elevated p-5 no-underline"
        >
          <div class="flex items-center justify-between gap-3">
            <h3 class="m-0 text-base font-medium text-default group-hover:text-primary">
              {{ doc.title }}
            </h3>
            <UIcon
              name="i-lucide-arrow-right"
              class="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5"
            />
          </div>
          <p v-if="doc.description" class="mb-0 mt-2 text-sm leading-relaxed text-muted">
            {{ doc.description }}
          </p>
        </NuxtLink>
      </div>
    </section>
  </UContainer>
</template>
