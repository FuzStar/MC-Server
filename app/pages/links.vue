<script setup lang="ts">
import { site } from '~/data/site.config'

useSeoMeta({
  title: `友情链接 · ${site.name}`,
  description: `${site.name} 的兽圈同好社区与朋友们的站点。`,
})
</script>

<template>
  <div>
    <UContainer class="py-12 md:py-16">
      <p class="m-0 font-mono text-sm text-muted">友链</p>
      <h1 class="m-0 mt-2 font-serif text-3xl font-medium md:text-4xl">
        去朋友们那儿看看
      </h1>
      <p class="mb-10 mt-4 max-w-xl text-sm leading-relaxed text-muted">
        兽圈同好社区，方块世界不止一个。想交换友链的话，来
        <a
          :href="site.qq.joinUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="text-highlighted underline underline-offset-4 hover:text-primary"
        >QQ 群</a>
        聊聊。
      </p>

      <div class="grid gap-4 sm:grid-cols-2">
        <a
          v-for="link in site.friendLinks"
          :key="link.url"
          :href="link.url"
          target="_blank"
          rel="noopener noreferrer"
          class="lift group flex flex-col rounded-2xl border border-default bg-elevated p-6 no-underline"
        >
          <div class="flex items-center justify-between gap-3">
            <span class="font-serif text-lg font-medium text-default">{{ link.name }}</span>
            <UIcon
              name="i-lucide-arrow-up-right"
              class="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </div>
          <p class="m-0 mt-2 text-sm leading-relaxed text-muted">{{ link.desc }}</p>
          <p class="m-0 mt-4 font-mono text-xs text-dimmed">{{ link.url.replace(/^https?:\/\//, '') }}</p>
        </a>
      </div>
    </UContainer>
  </div>
</template>
