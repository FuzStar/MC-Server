<script setup lang="ts">
defineProps<{
  tone: 'amber' | 'sky' | 'rose'
  label: string
}>()

const toneClass: Record<'amber' | 'sky' | 'rose', string> = {
  amber: 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300',
  sky: 'bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-300',
  rose: 'bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300',
}
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
    :class="toneClass[tone]"
  >
    {{ label }}
  </span>
</template>
