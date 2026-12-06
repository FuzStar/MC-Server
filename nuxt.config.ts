import { site } from './app/data/site.config'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-04',
  modules: ['@nuxt/ui', '@nuxt/content'],

  devtools: { enabled: false },

  /** 静态站点生成 */
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/'],
    },
  },

  ui: {
    /** 使用系统字体栈（面向国内环境，不引外部字体），关闭字体抓取 */
    fonts: false,
  },

  css: [
    // 思源宋体自托管（fontsource 按 unicode-range 分片，只加载用到的字形）
    '@fontsource/noto-serif-sc/500.css',
    '@fontsource/noto-serif-sc/600.css',
    '~/assets/css/main.css',
  ],

  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      title: `${site.name} — ${site.org} 旗下兽圈社区 Minecraft 服务器`,
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: site.seo.description },
        { name: 'keywords', content: site.seo.keywords },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
})
