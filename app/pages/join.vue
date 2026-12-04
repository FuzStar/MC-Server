<script setup lang="ts">
import { servers } from '~/data/servers'
import { site } from '~/data/site.config'

useSeoMeta({
  title: '加入说明 — 暖绒星港',
})
</script>

<template>
  <UContainer class="max-w-3xl py-12 md:py-16">
    <p class="mb-2 mt-0 text-sm text-muted">加入</p>
    <h1 class="m-0 font-serif text-3xl font-medium md:text-4xl">
      选好世界，直接上线。
    </h1>
    <p class="mt-4 mb-0 leading-relaxed text-muted">
      星港所有服务器均
      <span class="text-highlighted">无白名单</span>
      ——不需要申请，不需要等审批，选好世界填上地址就能进。QQ 群可加可不加，但群里有更新公告和活动通知，建议加上。
    </p>

    <UAlert
      class="mt-6"
      icon="i-lucide-info"
      color="primary"
      variant="soft"
      :title="site.qq.note"
    />

    <!-- 通用步骤 -->
    <section class="mt-12">
      <h2 class="m-0 text-xl font-medium">通用流程</h2>
      <div class="mt-5 flex flex-col gap-4">
        <div class="flex items-start gap-4">
          <span
            class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-inverted"
          >1</span>
          <p class="m-0 leading-relaxed text-muted">
            <span class="text-highlighted">启动对应版本的客户端。</span>
            生存服 Java 端多版本兼容，装什么版本都能进；两个模组服需要各自的加载器与版本（见下方）。
          </p>
        </div>
        <div class="flex items-start gap-4">
          <span
            class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-inverted"
          >2</span>
          <p class="m-0 leading-relaxed text-muted">
            <span class="text-highlighted">添加服务器地址。</span>
            多人游戏 → 添加服务器 → 粘贴对应地址。基岩版玩家走生存服专用端口。
          </p>
        </div>
        <div class="flex items-start gap-4">
          <span
            class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-inverted"
          >3</span>
          <p class="m-0 leading-relaxed text-muted">
            <span class="text-highlighted">进服后先看出生点告示牌。</span>
            想融入更快的话，在群里打声招呼，会有人来接你。
          </p>
        </div>
      </div>
    </section>

    <!-- 各服地址 -->
    <section class="mt-12">
      <div class="mb-6 flex items-baseline gap-4">
        <h2 class="m-0 text-xl font-medium">各服地址与客户端要求</h2>
        <span class="h-px flex-1 bg-border" />
      </div>

      <div class="flex flex-col gap-4">
        <UCard v-for="server in servers" :key="server.id" variant="outline">
          <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 class="m-0 text-base font-medium">{{ server.name }}</h3>
            <ServerBadge :tone="server.tone" :label="server.version" />
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <code class="rounded-md bg-muted px-3 py-1.5 font-mono text-sm">
              {{ server.address }}
            </code>
            <CopyButton :value="server.address" size="sm" />
          </div>

          <p v-if="server.bedrockPort" class="mb-0 mt-3 text-sm text-muted">
            基岩版：地址不变，端口填
            <code class="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">{{ server.bedrockPort }}</code>
          </p>
        </UCard>
      </div>
    </section>

    <!-- QQ 群 -->
    <section class="mt-12">
      <div class="night-sky relative overflow-hidden rounded-3xl p-6 md:p-8">
        <h2 class="m-0 text-xl font-medium text-amber-50">QQ 群：{{ site.qq.group }}</h2>
        <p class="mt-3 mb-5 leading-relaxed text-amber-50/65">{{ site.qq.note }}</p>
        <UButton
          :to="site.qq.joinUrl"
          external
          target="_blank"
          label="一键加群"
          color="primary"
          variant="solid"
          trailing-icon="i-lucide-external-link"
        />
      </div>
    </section>
  </UContainer>
</template>
