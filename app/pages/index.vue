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
const others = servers.filter(s => s.id !== 'survival')

/** slogan 拆成三段：「星港」二字点亮成港灯琥珀色 */
const sloganParts = computed(() => {
  const key = '星港'
  const i = site.slogan.indexOf(key)
  if (i < 0)
    return { pre: site.slogan, key: '', post: '' }
  return {
    pre: site.slogan.slice(0, i),
    key,
    post: site.slogan.slice(i + key.length),
  }
})
</script>

<template>
  <div>
    <!-- Hero：星港夜空，全站唯一的深色时刻 -->
    <UContainer class="pt-6 pb-4 md:pt-10">
      <div class="night-sky relative overflow-hidden rounded-2xl dark:border dark:border-white/10">
        <!-- 三维星空（WebGL，仅客户端） -->
        <ClientOnly>
          <HeroSky />
        </ClientOnly>
        <!-- 场景层：灯塔立在远山之上 -->
        <span class="star-layer" aria-hidden="true" />
        <span class="star-layer star-layer--b" aria-hidden="true" />
        <!-- 远山（后层） -->
        <svg
          class="absolute inset-x-0 bottom-0 z-0 h-20 w-full md:h-24"
          viewBox="0 0 1200 100"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 62 L80 44 170 58 250 34 330 54 420 26 510 50 600 38 690 58 780 30 870 52 970 38 1060 56 1140 42 1200 52 V100 H0 Z"
            fill="#101628"
            opacity="0.9"
          />
        </svg>
        <!-- 灯塔 + 塔下暖光 -->
        <svg
          class="absolute bottom-0 left-6 z-0 h-32 md:left-10 md:h-36"
          viewBox="0 0 60 110"
          fill="none"
          aria-hidden="true"
        >
          <ellipse cx="30" cy="106" rx="26" ry="6" fill="#F59E0B" opacity="0.12" />
          <circle cx="30" cy="22" r="11" fill="#F59E0B" opacity="0.5" class="lantern-glow" />
          <polygon points="30,2 38,16 22,16" fill="#0d1220" />
          <rect x="24" y="16" width="12" height="10" rx="1.5" fill="#0d1220" />
          <rect x="26.5" y="18.5" width="7" height="5" rx="0.5" fill="#FCD34D" class="lantern" />
          <polygon points="21.5,26 38.5,26 47,110 13,110" fill="#0d1220" />
          <polygon points="19.8,50 40.2,50 42.4,64 17.6,64" fill="#161d31" />
        </svg>
        <!-- 远山（前层，盖住塔基） -->
        <svg
          class="absolute inset-x-0 bottom-0 z-0 h-14 w-full md:h-16"
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 34 L110 22 230 32 340 18 450 30 560 20 670 32 780 22 890 34 1000 24 1100 32 1200 26 V60 H0 Z"
            fill="#0a0e1a"
          />
        </svg>
        <div class="relative z-10 grid items-start gap-8 p-5 sm:p-8 md:grid-cols-[1.4fr_1fr] md:p-12">
          <div>
            <p class="mb-4 mt-0 font-mono text-xs text-amber-100/60">{{ site.eyebrow }}</p>
            <h1 class="m-0 max-w-xl font-serif text-4xl leading-tight font-medium text-amber-50 sm:text-5xl md:text-6xl">
              {{ sloganParts.pre }}<span class="text-amber-300">{{ sloganParts.key }}</span>{{ sloganParts.post }}
            </h1>
            <p class="mt-5 mb-0 max-w-xl text-base leading-relaxed text-amber-50/70">
              {{ site.intro }}
            </p>

            <div class="mt-8 flex flex-wrap items-center gap-3">
              <CopyButton :value="primary.address" label="复制服务器地址" />
              <UButton
                :to="site.qq.joinUrl"
                external
                target="_blank"
                label="加入 QQ 群"
                color="neutral"
                variant="ghost"
                trailing-icon="i-lucide-external-link"
                class="text-amber-50/80 hover:text-amber-50"
              />
            </div>
          </div>

          <ServerStatusPanel />
        </div>
      </div>
    </UContainer>

    <!-- 最新动态条 -->
    <UContainer v-if="latestNews" class="pb-2">
      <NuxtLink
        :to="latestNews.path"
        class="group flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-default px-4 py-3 no-underline transition-colors hover:bg-elevated"
      >
        <span class="font-mono text-xs text-muted">{{ latestNews.tag }}</span>
        <span class="text-sm font-medium text-default">{{ latestNews.title }}</span>
        <time class="font-mono text-xs text-muted">{{ latestNews.date }}</time>
        <span class="ml-auto inline-flex items-center gap-1 text-xs text-muted transition-colors group-hover:text-primary">
          查看动态
          <UIcon name="i-lucide-arrow-right" class="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </NuxtLink>
    </UContainer>

    <!-- 三个世界：一门牌两窄卡，打破等宽模板 -->
    <UContainer id="servers" class="scroll-mt-24 py-10">
      <SectionTitle title="三个世界，三种脾气" />

      <div class="grid gap-4 lg:grid-cols-2">
        <!-- 生存服：主线世界，给最宽的位置 -->
        <article class="lift flex flex-col overflow-hidden rounded-2xl border border-default bg-elevated lg:col-span-2">
          <img
            v-if="primary.image"
            :src="primary.image"
            :alt="primary.imageAlt"
            class="h-44 w-full object-cover sm:h-52"
            loading="lazy"
          >
          <div class="flex flex-1 flex-col p-6 lg:flex-row lg:gap-12">
            <div class="flex flex-col lg:w-2/5">
              <div class="mb-3 flex items-center justify-between gap-2">
                <ServerBadge :label="primary.badge" />
                <span class="text-xs text-muted">{{ primary.nickname }}</span>
              </div>

              <h3 class="m-0 text-2xl font-medium">{{ primary.name }}</h3>
              <p class="mt-1 mb-4 font-serif text-sm text-muted">{{ primary.tagline }}</p>
              <p class="m-0 text-sm leading-relaxed text-muted">{{ primary.description }}</p>

              <div class="mt-auto pt-6">
                <div class="border-t border-default pt-4">
                  <p class="m-0 font-mono text-xs text-muted">{{ primary.address }}</p>
                  <p class="m-0 mt-1 font-mono text-xs text-muted">基岩版同地址 · 端口 {{ primary.bedrockPort }}</p>
                  <div class="mt-3 flex items-center gap-2">
                    <CopyButton :value="primary.address" size="sm" />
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

            <ul class="m-0 grid list-none content-start gap-x-8 gap-y-2 p-0 pt-6 text-sm sm:grid-cols-2 lg:w-3/5 lg:self-center lg:pt-0">
              <li
                v-for="feature in primary.features"
                :key="feature"
                class="flex items-start gap-2 text-muted"
              >
                <span class="mt-[9px] size-1 shrink-0 rounded-full bg-current opacity-60" />
                <span>{{ feature }}</span>
              </li>
            </ul>
          </div>
        </article>

        <!-- 两个模组服 -->
        <article
          v-for="server in others"
          :key="server.id"
          class="lift flex flex-col overflow-hidden rounded-2xl border border-default bg-elevated"
        >
          <img
            v-if="server.image"
            :src="server.image"
            :alt="server.imageAlt"
            class="h-40 w-full object-cover"
            loading="lazy"
          >
          <div class="flex flex-1 flex-col p-6">
            <div class="mb-3 flex items-center justify-between gap-2">
              <ServerBadge :label="server.badge" />
              <span class="text-xs text-muted">{{ server.nickname }}</span>
            </div>

            <h3 class="m-0 text-lg font-medium">{{ server.name }}</h3>
            <p class="mt-1 mb-3 font-serif text-sm text-muted">{{ server.tagline }}</p>
            <p class="m-0 text-sm leading-relaxed text-muted">{{ server.description }}</p>

            <ul class="m-0 mt-4 list-none p-0 text-sm">
              <li
                v-for="feature in server.features"
                :key="feature"
                class="mb-1.5 flex items-start gap-2 text-muted"
              >
                <span class="mt-2 size-1 shrink-0 rounded-full bg-current opacity-60" />
                <span>{{ feature }}</span>
              </li>
            </ul>

            <div class="mt-auto pt-4">
              <div class="border-t border-default pt-4">
                <p class="m-0 font-mono text-xs text-muted">{{ server.address }}</p>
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
        </article>
      </div>
    </UContainer>

    <!-- 加入引导：回到暖纸面，不再复制夜空 -->
    <UContainer class="pb-16">
      <div class="flex flex-col gap-8 rounded-2xl border border-default bg-elevated p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
        <div class="max-w-2xl">
          <h2 class="m-0 text-xl font-medium">加入只要两步</h2>
          <div class="mt-6 grid gap-5 sm:grid-cols-2">
            <div class="flex items-start gap-3">
              <span class="font-mono text-sm text-primary">01</span>
              <p class="m-0 text-sm leading-relaxed text-muted">无白名单，选好想玩的服，直接填地址进去</p>
            </div>
            <div class="flex items-start gap-3">
              <span class="font-mono text-sm text-primary">02</span>
              <p class="m-0 text-sm leading-relaxed text-muted">建议顺手加个 QQ 群，公告和活动都在那里</p>
            </div>
          </div>
        </div>
        <UButton
          to="/join"
          label="查看完整加入说明"
          color="primary"
          variant="solid"
          size="lg"
          trailing-icon="i-lucide-arrow-right"
          class="shrink-0"
        />
      </div>
    </UContainer>
  </div>
</template>
