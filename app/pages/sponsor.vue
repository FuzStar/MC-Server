<script setup lang="ts">
import { site } from '~/data/site.config'
import {
  sponsorEmptyText,
  sponsorIntro,
  sponsorTiers,
  sponsors,
} from '~/data/sponsor'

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
      </div>

      <div v-if="sponsors.length" class="flex flex-wrap gap-2">
        <UBadge
          v-for="sponsor in sponsors"
          :key="sponsor.name"
          color="neutral"
          variant="outline"
          size="lg"
        >
          {{ sponsor.name }}<span v-if="sponsor.note" class="text-muted">&nbsp;· {{ sponsor.note }}</span>
        </UBadge>
      </div>
      <p v-else class="m-0 text-sm text-muted">{{ sponsorEmptyText }}</p>
    </section>
  </UContainer>
</template>
