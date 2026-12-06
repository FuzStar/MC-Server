<script setup lang="ts">
/**
 * 安静的版本标签：mono 小字 + hairline 描边，不抢内容的戏。
 */
defineProps<{
  label: string
}>()
</script>

<template>
  <span
    class="inline-flex items-center rounded-md border border-default px-2 py-0.5 font-mono text-xs text-muted"
  >
    {{ label }}
  </span>
</template>
