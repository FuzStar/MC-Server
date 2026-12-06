<script setup lang="ts">
import { punishmentLadder, ruleNotice, ruleSections } from '~/data/rules'

useSeoMeta({
  title: '服务器规则 — 暖绒星港',
})
</script>

<template>
  <UContainer class="max-w-3xl py-12 md:py-16">
    <p class="mb-2 mt-0 font-mono text-xs text-muted">规则</p>
    <h1 class="m-0 font-serif text-3xl font-medium md:text-4xl">
      规矩不多，但都在这儿了
    </h1>
    <p class="mt-4 mb-0 leading-relaxed text-muted">
      星港相信成年人的自觉：大部分规则归结起来只有一句话——
      <span class="text-highlighted">把别人的世界当成自己的世界来尊重。</span>
      下面是具体的展开。
    </p>

    <section
      v-for="section in ruleSections"
      :key="section.title"
      class="mt-12"
    >
      <SectionTitle :title="section.title" :icon="section.icon" />

      <div class="flex flex-col gap-3">
        <div
          v-for="item in section.items"
          :key="item.title"
          class="rounded-xl border border-default p-5"
        >
          <h3 class="m-0 text-base font-medium">{{ item.title }}</h3>
          <p class="mb-0 mt-2 leading-relaxed text-muted">{{ item.detail }}</p>
        </div>
      </div>
    </section>

    <!-- 处理阶梯 -->
    <section class="mt-12">
      <SectionTitle title="违规处理" />

      <div class="grid gap-3 sm:grid-cols-3">
        <div
          v-for="step in punishmentLadder"
          :key="step.level"
          class="rounded-xl bg-muted p-5"
        >
          <p class="m-0 text-xs text-muted">{{ step.level }}</p>
          <p class="mb-1 mt-1 text-base font-medium">{{ step.action }}</p>
          <p class="m-0 text-sm leading-relaxed text-muted">{{ step.detail }}</p>
        </div>
      </div>
    </section>

    <UAlert
      class="mt-10"
      icon="i-lucide-scale"
      color="neutral"
      variant="subtle"
      :description="ruleNotice"
    />

    <NuxtLink
      to="/bans"
      class="mt-6 flex items-center justify-between rounded-xl border border-default p-5 transition hover:bg-elevated"
    >
      <span class="text-sm">
        <span class="font-medium">处罚全程公示</span>
        <span class="text-muted">—— 处罚数据库直连，无黑箱操作</span>
      </span>
      <UIcon name="i-lucide-arrow-right" class="size-4 text-primary" />
    </NuxtLink>
  </UContainer>
</template>
