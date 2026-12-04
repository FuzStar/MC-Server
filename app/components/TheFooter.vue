<script setup lang="ts">
import { site } from '~/data/site.config'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-default">
    <UContainer class="flex flex-col items-start justify-between gap-3 py-6 text-sm text-muted sm:flex-row sm:items-center">
      <p class="m-0">{{ site.footer.disclaimer }}</p>
      <p class="m-0 text-muted">
        {{ site.org }} 旗下社区服务器 · {{ site.name }} © {{ year }}
      </p>
    </UContainer>
  </footer>
</template>
