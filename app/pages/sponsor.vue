<script setup lang="ts">
import { site } from '~/data/site.config'
import {
  sponsorEmptyText,
  sponsorIntro,
  sponsorTiers,
  sponsors,
} from '~/data/sponsor'
import type { Sponsor } from '~/data/sponsor'

interface ApiSponsor {
  name: string
  avatar?: string
  amount: string
  plan?: string
}

/** 构建时由 scripts/fetch-afdian.mjs 生成的静态名单（爱发电） */
const { data: apiData } = await useAsyncData<{
  enabled: boolean
  list: ApiSponsor[]
}>('afdian-sponsors', () => $fetch('/afdian-sponsors.json'), {
  default: () => ({ enabled: false, list: [] }),
})

/** 爱发电名单优先，手动名单按名字去重后补充在后 */
const mergedSponsors = computed<(Sponsor | ApiSponsor)[]>(() => {
  const apiList = apiData.value?.list ?? []
  const seen = new Set(apiList.map((s) => s.name))
  return [...apiList, ...sponsors.filter((s) => !seen.has(s.name))]
})

const hasApiData = computed(() => apiData.value?.enabled === true)

useSeoMeta({
  title: '赞助支持 — 暖绒星港',
})
</script>

<template>
  <UContainer class="max-w-3xl py-12 md:py-16">
    <p class="mb-2 mt-0 text-sm text-muted">赞助</p>
    <h1 class="m-0 font-serif text-3xl font-medium md:text-4xl">
      {{ sponsorIntro.title }}
    </h1>
    <p class="mt-4 mb-0 leading-relaxed text-muted">
      {{ sponsorIntro.description }}
    </p>

    <!-- 爱发电入口 -->
    <div v-if="site.afdian.enabled" class="mt-8">
      <UButton
        :to="site.afdian.url"
        external
        target="_blank"
        label="前往爱发电支持"
        color="primary"
        variant="solid"
        trailing-icon="i-lucide-heart"
        size="lg"
      />
    </div>
    <UAlert
      v-else
      class="mt-8"
      icon="i-lucide-heart"
      color="primary"
      variant="soft"
      title="爱发电主页配置中"
      description="在 site.config.ts 中填入 afdian.url 并将 enabled 设为 true，这里会出现直达按钮。"
    />

    <!-- 档位 -->
    <section v-if="sponsorTiers.length" class="mt-14">
      <div class="mb-6 flex items-baseline gap-4">
        <h2 class="m-0 text-xl font-medium">赞助档位</h2>
        <span class="h-px flex-1 bg-border" />
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <div
          v-for="tier in sponsorTiers"
          :key="tier.name"
          class="lift rounded-2xl border border-default bg-elevated p-6"
        >
          <div class="mb-3 flex items-baseline justify-between gap-2">
            <h3 class="m-0 text-base font-medium">{{ tier.name }}</h3>
            <span class="font-mono text-sm text-primary">{{ tier.price }}</span>
          </div>
          <ul class="m-0 list-none p-0 text-sm">
            <li
              v-for="perk in tier.perks"
              :key="perk"
              class="mb-1.5 flex items-start gap-2 text-muted"
            >
              <UIcon name="i-lucide-check" class="mt-1 size-3.5 shrink-0 text-primary" />
              <span>{{ perk }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- 名单 -->
    <section class="mt-14">
      <div class="mb-6 flex items-baseline gap-4">
        <h2 class="m-0 text-xl font-medium">感谢名单</h2>
        <span class="h-px flex-1 bg-border" />
        <span v-if="mergedSponsors.length" class="text-sm text-muted">
          共 {{ mergedSponsors.length }} 位
        </span>
      </div>

      <div v-if="mergedSponsors.length" class="flex flex-wrap gap-2.5">
        <div
          v-for="sponsor in mergedSponsors"
          :key="sponsor.name"
          class="flex items-center gap-2.5 rounded-full border border-default bg-elevated py-1.5 pl-1.5 pr-4"
        >
          <img
            v-if="'avatar' in sponsor && sponsor.avatar"
            :src="sponsor.avatar"
            :alt="sponsor.name"
            class="size-8 shrink-0 rounded-full object-cover"
            loading="lazy"
          >
          <span
            v-else
            class="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm text-primary"
          >
            {{ sponsor.name.slice(0, 1) }}
          </span>
          <span class="text-sm font-medium">{{ sponsor.name }}</span>
          <span
            v-if="'amount' in sponsor && sponsor.amount"
            class="font-mono text-xs text-primary"
          >
            ¥{{ sponsor.amount }}
          </span>
          <span
            v-if="sponsor.note || ('plan' in sponsor && sponsor.plan)"
            class="text-xs text-muted"
          >
            · {{ sponsor.note || ('plan' in sponsor ? sponsor.plan : '') }}
          </span>
        </div>
      </div>
      <p v-else class="m-0 text-sm text-muted">{{ sponsorEmptyText }}</p>
      <p v-if="hasApiData" class="mt-3 mb-0 text-xs text-muted">
        名单来自爱发电，按累计赞助金额排序 · 不想展示名字？爱发电设置里可以隐藏赞助记录
      </p>
    </section>
  </UContainer>
</template>
