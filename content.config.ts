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
  },
})
