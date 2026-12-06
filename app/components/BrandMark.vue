<script setup lang="ts">
/**
 * 暖绒星港的灯塔标记：单色扁平 glyph。
 * 导航 logo、章节标题共用，是全站唯一的品牌符号。
 */
</script>

<template>
  <svg
    class="size-[1em] shrink-0"
    viewBox="0 0 18 18"
    fill="none"
    aria-hidden="true"
  >
    <!-- 港灯光线 -->
    <path
      d="M2.4 5.4 5.2 6.6M15.6 5.4 12.8 6.6M9 1.8v2"
      stroke="currentColor"
      stroke-width="1.3"
      stroke-linecap="round"
      opacity="0.55"
    />
    <!-- 灯室 -->
    <rect x="6.9" y="4.8" width="4.2" height="2.6" rx="0.6" fill="currentColor" />
    <!-- 塔身 -->
    <path d="M7.5 7.4h3L12 16H6z" fill="currentColor" />
    <!-- 底座 -->
    <path d="M4.8 16h8.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
  </svg>
</template>
