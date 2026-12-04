<script setup lang="ts">
import { site } from '~/data/site.config'

const nav = [
  { label: '世界', to: '/#servers' },
  { label: '加入', to: '/join' },
  { label: '规则', to: '/rules' },
  { label: '封禁公示', to: '/bans' },
  { label: '赞助', to: '/sponsor' },
]
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-default bg-default/80 backdrop-blur">
    <UContainer class="flex h-16 items-center justify-between gap-4">
      <NuxtLink to="/" class="flex items-center gap-2.5">
        <svg class="size-5 shrink-0" viewBox="0 0 18 18" aria-hidden="true">
          <path
            d="M9 1l2.2 5.4L17 7.6l-4.2 3.6 1.3 5.8L9 13.9 3.9 17l1.3-5.8L1 7.6l5.8-1.2z"
            fill="currentColor"
            class="text-primary"
          />
        </svg>
        <span class="text-base font-medium">{{ site.name }}</span>
      </NuxtLink>

      <nav class="hidden items-center gap-1 sm:flex">
        <UButton
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          :label="item.label"
          color="neutral"
          variant="ghost"
        />
        <UButton
          v-if="site.blueMapUrl"
          :to="site.blueMapUrl"
          external
          target="_blank"
          label="在线地图"
          color="neutral"
          variant="ghost"
          icon="i-lucide-map"
        />
        <UButton
          :to="site.qq.joinUrl"
          external
          target="_blank"
          label="QQ 群"
          color="primary"
          variant="subtle"
          trailing-icon="i-lucide-external-link"
          class="ml-2"
        />
      </nav>

      <nav class="flex items-center gap-1 sm:hidden">
        <UButton
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          :label="item.label"
          color="neutral"
          variant="ghost"
          size="sm"
        />
        <UButton
          :to="site.qq.joinUrl"
          external
          target="_blank"
          label="QQ 群"
          color="primary"
          variant="subtle"
          size="sm"
          class="ml-1"
        />
      </nav>
    </UContainer>
  </header>
</template>
