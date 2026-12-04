<script setup lang="ts">
const props = defineProps<{
  value: string
  label?: string
}>()

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(props.value)
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => (copied.value = false), 2000)
  }
  catch {
    // 剪贴板不可用（HTTP 环境）时静默失败，按钮保持原样
  }
}
</script>

<template>
  <UButton
    :label="copied ? '已复制' : (label ?? '复制')"
    :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
    color="primary"
    variant="subtle"
    @click="copy"
  />
</template>
