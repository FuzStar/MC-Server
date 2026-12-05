/**
 * 生成 OG 分享卡片 public/og.png（1200×630）。
 * 手绘 SVG（星港夜空主视觉）→ sharp 渲染为 PNG，一次性产物，提交进仓库。
 * 跑法：node scripts/generate-og.mjs
 */
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// 星点：与官网 night-sky 一致的手法，随机但固定种子
const stars = Array.from({ length: 46 }, (_, i) => {
  const x = ((i * 137 + 61) % 1180) + 10
  const y = ((i * 251 + 97) % 560) + 20
  const r = i % 7 === 0 ? 2.2 : i % 3 === 0 ? 1.6 : 1.1
  const o = i % 5 === 0 ? 0.9 : 0.45 + (i % 4) * 0.12
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF1D1" opacity="${o.toFixed(2)}"/>`
}).join('')

const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#131828"/>
      <stop offset="0.52" stop-color="#1c2338"/>
      <stop offset="1" stop-color="#2a2135"/>
    </linearGradient>
    <radialGradient id="harbor" cx="0.78" cy="1.02" r="0.55">
      <stop offset="0" stop-color="#F59E0B" stop-opacity="0.32"/>
      <stop offset="0.55" stop-color="#F59E0B" stop-opacity="0.10"/>
      <stop offset="1" stop-color="#F59E0B" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="moon" cx="0.16" cy="0.10" r="0.35">
      <stop offset="0" stop-color="#818CF8" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#818CF8" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#sky)"/>
  ${stars}
  <rect width="1200" height="630" fill="url(#moon)"/>
  <rect width="1200" height="630" fill="url(#harbor)"/>

  <!-- 品牌名 -->
  <text x="90" y="252" font-family="SimSun, 'Songti SC', serif" font-size="104"
        fill="#FFF8E7" letter-spacing="14">暖绒星港</text>

  <!-- 琥珀分隔线 -->
  <rect x="94" y="298" width="72" height="3" rx="1.5" fill="#F59E0B"/>
  <rect x="176" y="298" width="18" height="3" rx="1.5" fill="#F59E0B" opacity="0.5"/>

  <!-- slogan -->
  <text x="90" y="366" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="30"
        fill="#E8DFCB" letter-spacing="3">愿你在星港，遇见同好，也遇见自己。</text>

  <!-- 说明行 -->
  <text x="90" y="428" font-family="'Microsoft YaHei', 'PingFang SC', sans-serif" font-size="19"
        fill="#A79FB8" letter-spacing="1">FuzzStar 旗下 · 兽圈社区 Minecraft 服务器 · Java / 基岩互通</text>

  <!-- 地址徽章 -->
  <rect x="90" y="486" width="332" height="52" rx="26" fill="#0E1322" opacity="0.75" stroke="#F59E0B" stroke-opacity="0.45"/>
  <circle cx="122" cy="512" r="5" fill="#4ADE80"/>
  <text x="142" y="520" font-family="Consolas, 'Courier New', monospace" font-size="22"
        fill="#F5C97B">play.fuzstar.net</text>

  <!-- 域名水印 -->
  <text x="1110" y="596" text-anchor="end" font-family="'Microsoft YaHei', sans-serif" font-size="17"
        fill="#726C82" letter-spacing="1">mc.fuzstar.net</text>
</svg>`

const out = resolve(root, 'public/og.png')
await sharp(Buffer.from(svg)).png().toFile(out)
console.log('[og] 写入', out)
