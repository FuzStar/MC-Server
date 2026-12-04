/**
 * 赞助页数据。
 *
 * 档位与名单请在此维护。后续接入爱发电开放 API 时：
 *  1. 在 .env 配置 AFDIAN_USER_ID / AFDIAN_TOKEN（token 绝不写入仓库）
 *  2. 在 nitro prerender 阶段调用 https://afdian.com/api/open/query-orders
 *     拉取最新赞助名单写入本页（SSG 构建时固化，无密钥泄露风险）
 *  3. 将 site.config.ts 中 afdian.enabled 设为 true 并填入主页地址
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
