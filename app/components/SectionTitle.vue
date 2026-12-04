<script setup lang="ts">
defineProps<{
  title: string
  icon?: string
}>()
</script>

<template>
  <div class="mb-6 flex items-center gap-3">
    <UIcon v-if="icon" :name="icon" class="size-5 text-primary" />
    <svg v-else class="size-4 shrink-0 text-primary" viewBox="0 0 18 18" aria-hidden="true">
      <path
        d="M9 1l2.2 5.4L17 7.6l-4.2 3.6 1.3 5.8L9 13.9 3.9 17l1.3-5.8L1 7.6l5.8-1.2z"
        fill="currentColor"
      />
    </svg>
    <h2 class="m-0 text-xl font-medium">{{ title }}</h2>
    <span class="h-px flex-1 bg-border" />
  </div>
</template>
