<script setup lang="ts">
import { site } from '~/data/site.config'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-default">
    <UContainer class="pb-8 pt-10">
      <!-- 海平线：灯塔守在正中 -->
      <div class="flex items-center gap-4" aria-hidden="true">
        <span class="h-px flex-1 bg-border" />
        <BrandMark class="text-lg text-primary/60" />
        <span class="h-px flex-1 bg-border" />
      </div>
      <!-- 友情链接 -->
      <div
        v-if="site.friendLinks?.length"
        class="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5"
      >
        <NuxtLink
          to="/links"
          class="font-mono text-xs text-muted underline-offset-4 hover:text-default hover:underline"
        >友链</NuxtLink>
        <a
          v-for="link in site.friendLinks"
          :key="link.url"
          :href="link.url"
          target="_blank"
          rel="noopener noreferrer"
          :title="link.desc"
          class="text-sm text-muted underline-offset-4 transition-colors hover:text-default hover:underline"
        >{{ link.name }}</a>
      </div>
      <div
        class="mt-6 flex flex-col items-start gap-2 text-sm text-muted sm:flex-row sm:items-center sm:justify-between"
      >
        <p class="m-0">{{ site.footer.disclaimer }}</p>
        <p class="m-0 text-muted">
          {{ site.org }} 旗下社区服务器 · {{ site.name }} © {{ year }}
        </p>
      </div>
    </UContainer>
  </footer>
</template>
