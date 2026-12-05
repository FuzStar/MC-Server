import { defineContentConfig, defineCollection, z } from '@nuxt/content'

/**
 * 文档集合：app/content/docs/ 下的 Markdown 文件。
 * frontmatter 约定：
 *   title      页面标题（必填）
 *   description 摘要，文档中心卡片展示
 *   section    分组名（入门 / 玩法指南 / 帮助），决定文档中心与侧边栏的分组
 *   order      同组内排序，小者在前
 */
export default defineContentConfig({
  collections: {
    docs: defineCollection({
      type: 'page',
      source: 'docs/*.md',
      schema: z.object({
        title: z.string(),
        description: z.string().optional(),
        section: z.string().default('其他'),
        order: z.number().default(99),
      }),
    }),
    /**
     * 动态公告集合：content/news/ 下的 Markdown 文件。
     * frontmatter 约定：
     *   title       标题（必填）
     *   description 摘要，列表与首页公告条展示
     *   date        发布日期 YYYY-MM-DD（必填，倒序排列）
     *   tag         标签（公告 / 更新 / 活动），默认「公告」
     */
    news: defineCollection({
      type: 'page',
      source: 'news/*.md',
      schema: z.object({
        title: z.string(),
        description: z.string().optional(),
        date: z.string(),
        tag: z.string().default('公告'),
      }),
    }),
  },
})
