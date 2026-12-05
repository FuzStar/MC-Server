<script setup lang="ts">
import { servers } from '~/data/servers'
import { site } from '~/data/site.config'

useSeoMeta({
  title: `${site.name} — ${site.slogan}`,
})

/** 最新一条动态，用于首页公告条 */
interface NewsItem {
  path: string
  title: string
  date: string
  tag: string
}
const { data: latestNews } = await useAsyncData('latest-news', () =>
  queryCollection('news').order('date', 'DESC').limit(1).first() as Promise<NewsItem | null>)

const primary = servers.find(s => s.id === 'survival')!

const accentClass: Record<'amber' | 'sky' | 'rose', string> = {
  amber: 'bg-amber-400',
  sky: 'bg-sky-400',
  rose: 'bg-rose-400',
}
</script>

<template>
  <div>
    <!-- Hero：星港夜空 -->
    <UContainer class="pt-6 pb-4 md:pt-10">
      <div class="night-sky relative overflow-hidden rounded-3xl">
        <!-- 三维星空（WebGL，仅客户端） -->
        <ClientOnly>
          <HeroSky />
        </ClientOnly>
        <!-- 装饰层：闪烁星星 / 流星 / 灯塔 -->
        <span class="star-layer" aria-hidden="true" />
        <span class="star-layer star-layer--b" aria-hidden="true" />
        <span class="shooting-star" aria-hidden="true" />
        <svg
          class="absolute bottom-0 left-7 z-0 hidden h-32 md:block"
          viewBox="0 0 60 110"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="30" cy="22" r="11" fill="#F59E0B" opacity="0.5" class="lantern-glow" />
          <polygon points="30,2 38,16 22,16" fill="#0d1220" />
          <rect x="24" y="16" width="12" height="10" rx="1.5" fill="#0d1220" />
          <rect x="26.5" y="18.5" width="7" height="5" rx="0.5" fill="#FCD34D" class="lantern" />
          <polygon points="21.5,26 38.5,26 47,110 13,110" fill="#0d1220" />
          <polygon points="19.8,50 40.2,50 42.4,64 17.6,64" fill="#161d31" />
        </svg>
        <div class="relative z-10 grid items-start gap-8 p-5 sm:p-8 md:grid-cols-[1.4fr_1fr] md:p-12">
          <div>
            <p class="mb-4 mt-0 text-sm text-amber-200/80">{{ site.eyebrow }}</p>
            <h1 class="m-0 font-serif text-3xl leading-snug font-medium text-amber-50 sm:text-4xl md:text-5xl">
              {{ site.slogan }}
            </h1>
            <p class="mt-5 mb-0 max-w-xl text-base leading-relaxed text-amber-50/65">
              {{ site.intro }}
            </p>

            <div class="mt-8 flex flex-wrap items-center gap-3">
              <CopyButton :value="primary.address" label="复制服务器地址" />
              <UButton
                :to="site.qq.joinUrl"
                external
                target="_blank"
                label="加入 QQ 群"
                color="primary"
                variant="ghost"
                trailing-icon="i-lucide-external-link"
              />
            </div>
          </div>

          <ServerStatusPanel class="shadow-xl shadow-black/20" />
        </div>
      </div>
    </UContainer>

    <!-- 最新动态条 -->
    <UContainer v-if="latestNews" class="pb-2">
      <NuxtLink
        :to="latestNews.path"
        class="group flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 no-underline transition-colors hover:border-primary/50"
      >
        <UBadge color="primary" variant="soft" size="sm">{{ latestNews.tag }}</UBadge>
        <span class="text-sm font-medium text-default">{{ latestNews.title }}</span>
        <time class="font-mono text-xs text-muted">{{ latestNews.date }}</time>
        <span class="ml-auto inline-flex items-center gap-1 text-xs text-primary">
          查看动态
          <UIcon name="i-lucide-arrow-right" class="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </NuxtLink>
    </UContainer>

    <!-- 三个世界 -->
    <UContainer id="servers" class="scroll-mt-24 py-10">
      <SectionTitle title="三个世界，三种脾气" />

      <div class="grid gap-4 lg:grid-cols-3">
        <div
          v-for="server in servers"
          :key="server.id"
          class="lift flex flex-col rounded-2xl border border-default bg-elevated"
        >
          <div class="h-1 rounded-t-2xl" :class="accentClass[server.tone]" />
          <div class="flex flex-1 flex-col p-6">
            <div class="mb-3 flex items-center justify-between gap-2">
              <ServerBadge :tone="server.tone" :label="server.badge" />
              <span class="text-xs text-muted">{{ server.nickname }}</span>
            </div>

            <h3 class="m-0 text-lg font-medium">{{ server.name }}</h3>
            <p class="mt-1 mb-3 font-serif text-sm text-primary">{{ server.tagline }}</p>
            <p class="m-0 text-sm leading-relaxed text-muted">{{ server.description }}</p>

            <ul class="m-0 mt-4 list-none p-0 text-sm">
              <li
                v-for="feature in server.features"
                :key="feature"
                class="mb-1.5 flex items-start gap-2 text-muted"
              >
                <span class="mt-2 size-1 shrink-0 rounded-full bg-primary" />
                <span>{{ feature }}</span>
              </li>
            </ul>

            <div class="mt-4 flex-1" />

            <div class="border-t border-default pt-4">
              <p class="m-0 font-mono text-xs text-muted">{{ server.address }}</p>
              <p v-if="server.bedrockPort" class="m-0 mt-1 font-mono text-xs text-muted">
                基岩版同地址 · 端口 {{ server.bedrockPort }}
              </p>
              <div class="mt-3 flex items-center gap-2">
                <CopyButton :value="server.address" size="sm" />
                <UButton
                  to="/join"
                  label="加入说明"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  trailing-icon="i-lucide-arrow-right"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </UContainer>

    <!-- 加入引导 -->
    <UContainer class="pb-14">
      <div class="night-sky relative overflow-hidden rounded-3xl">
        <div class="relative flex flex-wrap items-start justify-between gap-6 p-6 sm:p-8 md:p-10">
          <div class="max-w-xl">
            <h2 class="m-0 text-xl font-medium text-amber-50">加入只要两步</h2>
            <div class="mt-4 flex flex-col gap-3 sm:flex-row sm:gap-8">
              <p class="m-0 flex items-start gap-3 text-sm leading-relaxed text-amber-50/65">
                <UBadge color="primary" variant="solid" class="mt-0.5">1</UBadge>
                无白名单，选好想玩的服，直接填地址进去
              </p>
              <p class="m-0 flex items-start gap-3 text-sm leading-relaxed text-amber-50/65">
                <UBadge color="primary" variant="solid" class="mt-0.5">2</UBadge>
                建议顺手加个 QQ 群，公告和活动都在那里
              </p>
            </div>
          </div>
          <UButton
            to="/join"
            label="查看完整加入说明"
            color="primary"
            variant="solid"
            size="lg"
            trailing-icon="i-lucide-arrow-right"
          />
        </div>
      </div>
    </UContainer>
  </div>
</template>
