<script setup lang="ts">
import { site } from '~/data/site.config'

const nav = [
  { label: '世界', to: '/#servers', icon: 'i-lucide-globe' },
  { label: '动态', to: '/news', icon: 'i-lucide-newspaper' },
  { label: '文档', to: '/docs', icon: 'i-lucide-book-open' },
  { label: '加入', to: '/join', icon: 'i-lucide-door-open' },
  { label: '规则', to: '/rules', icon: 'i-lucide-scroll-text' },
  { label: '封禁公示', to: '/bans', icon: 'i-lucide-shield' },
  { label: '赞助', to: '/sponsor', icon: 'i-lucide-heart-handshake' },
  { label: '友链', to: '/links', icon: 'i-lucide-link' },
]

const mobileOpen = ref(false)
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-default bg-default/80 backdrop-blur">
    <UContainer class="flex h-16 items-center justify-between gap-4">
      <NuxtLink to="/" class="flex items-center gap-2.5">
        <BrandMark class="text-base text-primary" />
        <span class="text-base font-medium">{{ site.name }}</span>
      </NuxtLink>

      <nav class="hidden items-center gap-0.5 lg:flex">
        <UButton
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          :label="item.label"
          :icon="item.icon"
          color="neutral"
          variant="ghost"
          size="sm"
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

      <!-- 移动端/中屏：QQ 群主 CTA 常驻 + 汉堡菜单收纳其余导航 -->
      <div class="flex items-center gap-1.5 lg:hidden">
        <UButton
          :to="site.qq.joinUrl"
          external
          target="_blank"
          label="QQ 群"
          color="primary"
          variant="subtle"
          size="sm"
        />
        <UButton
          icon="i-lucide-menu"
          color="neutral"
          variant="ghost"
          size="sm"
          aria-label="打开菜单"
          @click="mobileOpen = true"
        />
      </div>
    </UContainer>

    <USlideover
      v-model:open="mobileOpen"
      side="right"
      title="导航"
      :ui="{ content: 'max-w-[280px]' }"
    >
      <template #body>
        <nav class="flex flex-col gap-1">
          <UButton
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            :label="item.label"
            :icon="item.icon"
            color="neutral"
            variant="ghost"
            size="lg"
            block
            class="justify-start"
            @click="mobileOpen = false"
          />
          <UButton
            v-if="site.blueMapUrl"
            :to="site.blueMapUrl"
            external
            target="_blank"
            label="在线地图"
            icon="i-lucide-map"
            color="neutral"
            variant="ghost"
            size="lg"
            block
            class="justify-start"
            @click="mobileOpen = false"
          />
          <USeparator class="my-2" />
          <UButton
            :to="site.qq.joinUrl"
            external
            target="_blank"
            label="加入 QQ 群"
            color="primary"
            variant="subtle"
            trailing-icon="i-lucide-external-link"
            block
            @click="mobileOpen = false"
          />
        </nav>
      </template>
    </USlideover>
  </header>
</template>
