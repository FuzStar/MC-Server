<script setup lang="ts">
defineProps<{
  title: string
  icon?: string
}>()
</script>

<template>
  <div class="mb-6 flex items-center gap-3">
    <UIcon v-if="icon" :name="icon" class="size-5 text-primary" />
    <BrandMark v-else class="text-[18px] text-primary" />
    <h2 class="m-0 text-xl font-medium">{{ title }}</h2>
    <span class="h-px flex-1 bg-border" />
  </div>
</template>
