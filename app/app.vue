<script setup lang="ts">
import { site } from '~/data/site.config'

/** 全局 SEO / 分享卡片：QQ、微信等聊天工具抓取 og 标签生成预览卡片 */
useSeoMeta({
  ogSiteName: () => site.name,
  ogTitle: () => `${site.name} — ${site.slogan}`,
  ogType: 'website',
  ogUrl: () => site.seo.url,
  ogImage: () => `${site.seo.url}/og.png`,
  ogImageWidth: '1200',
  ogImageHeight: '630',
  ogImageAlt: () => `${site.name} — ${site.slogan}`,
  ogDescription: () => site.seo.description,
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
