/**
 * 赞助页数据。
 *
 * 爱发电对接已完成（构建时拉取，scripts/fetch-afdian.mjs）：
 *  1. 在 .env 配置 AFDIAN_USER_ID / AFDIAN_TOKEN（开发者后台 https://afdian.com/dashboard/dev）
 *  2. npm run generate 时自动调用 query-sponsor 拉取全部赞助者写入
 *     public/afdian-sponsors.json，页面构建时固化（SSG，无密钥泄露风险）
 *  3. 在 site.config.ts 中填入 afdian.url 并把 enabled 设为 true
 *  未配置密钥时页面回退为下面的手动名单，两种方式可以并存。
 */

export const sponsorIntro = {
  title: '服务器运行不便宜，谢谢你看到这里。',
  description:
    '三台服务器、代理端与数据库的开销由 FuzzStar 维持。所有赞助一律用于服务器开支，不设强制门槛——不赞助也完全可以玩得开心。',
}

export interface SponsorTier {
  name: string
  price: string
  perks: string[]
}

/** 赞助档位：按实际情况填写，留空则页面显示占位提示 */
export const sponsorTiers: SponsorTier[] = [
  // 示例结构，取消注释并修改即可：
  // {
  //   name: '星港灯塔',
  //   price: '¥25 / 月',
  //   perks: ['赞助组标识（sponsor）', '专属粒子特效', '群内赞助专属头衔'],
  // },
]

export interface Sponsor {
  name: string
  note?: string
}

/** 赞助者名单（爱发电 API 接入前手动维护） */
export const sponsors: Sponsor[] = []

export const sponsorEmptyText = '首批赞助名单正在整理中。'
