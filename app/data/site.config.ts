/**
 * 站点全局配置 —— 整个网站的唯一信息源。
 * 改任何服务器信息、社群入口、品牌文案，只改这个文件。
 */

export const site = {
  /** 品牌信息 */
  name: '暖绒星港',
  nameEn: 'FuzStar Harbor',
  org: 'FuzzStar',
  slogan: '愿你在星港，遇见同好，也遇见自己',
  eyebrow: 'FuzzStar 旗下 · 兽圈社区 Minecraft 服务器',
  intro:
    '三个风格不同的世界，一群毛茸茸的伙伴。无白名单，进服即玩；Java 版与基岩版互通，随时等你上线。',

  /** SEO */
  seo: {
    /** 正式站点地址（无尾斜杠），用于 OG 分享卡片的绝对链接 */
    url: 'https://mc.fuzstar.net',
    description:
      '暖绒星港：面向国内兽圈的 Minecraft 社区服务器。生存服、幻形者诅咒、兽化实验室三个世界，Java / 基岩版互通，无白名单直接进入。',
    keywords:
      '暖绒星港,FuzzStar,兽圈,Minecraft服务器,生存服,幻形者诅咒,兽化实验室',
  },

  /** 社群入口 */
  qq: {
    group: '120371716',
    joinUrl: 'https://qm.qq.com/q/7qvthkmUr6',
    note: 'QQ 群可加可不加，但强烈建议加上：更新公告、活动通知、踩坑求助都在群里。',
  },

  /** BlueMap 在线地图（生存服已装 BlueMap，填公开访问地址后导航栏会出现入口） */
  blueMapUrl: 'https://maps.0xnm.cn/',

  /** 实时服务器状态：FurAPI-mc（sp.fuzstar.net），SSG 构建后由浏览器端拉取，无需密钥 */
  status: {
    enabled: true,
    apiBase: 'https://sp.fuzstar.net/api/stats',
    /** direct 直连查询映射：服务器 id → 查询目标（与 data/servers.ts 的 id 对应） */
    queries: {
      survival: { host: 'play.fuzstar.net', port: 40025, type: 'java' },
      ssc: { host: 'ssc.fuzstar.net', port: 40025, type: 'java' },
      changed: { host: 'changed.fuzstar.net', port: 40025, type: 'java' },
    } as Record<string, { host: string, port: number, type: 'java' | 'bedrock' }>,
    /** 基岩版状态：API 侧查询 40026/UDP 当前超时，待测速节点打通后取消注释 */
    // bedrock: { label: '生存服 · 基岩', host: 'play.fuzstar.net', port: 40026, type: 'bedrock' },
  },

  /** 爱发电 */
  afdian: {
    enabled: true,
    url: 'https://ifdian.net/a/nocturnemax',
    /** 档位与赞助名单见 app/data/sponsor.ts */
  },

  /** 封禁公示接口（LiteBans，服务见 services/ban-api，部署后填 base 地址） */
  banApi: {
    enabled: true,
    /** 部署 services/ban-api 后填 base，如 https://ban.fuzstar.net */
    base: 'https://banapi.fuzstar.net',
  },

  /** 友情链接（兽圈同好社区） */
  friendLinks: [
    {
      name: 'FurCraft',
      url: 'https://furcraft.top/',
      desc: '在方块世界中，与毛毛共绘未来',
    },
  ],

  /** 页脚 */
  footer: {
    disclaimer: '本站为社区服务器官网，与 Mojang Studios 及 Microsoft 无官方关联。',
    copyright: `© ${new Date().getFullYear()} ${'暖绒星港'} · FuzzStar 旗下社区服务器`,
  },
} as const

export type Site = typeof site
