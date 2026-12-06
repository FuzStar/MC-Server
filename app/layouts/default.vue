<template>
  <div class="relative flex min-h-screen flex-col bg-default text-highlighted">
    <!-- 港雾缓流：全站动态氛围层 -->
    <div class="atmosphere" aria-hidden="true">
      <span class="mist mist--sun" />
      <span class="mist mist--sea" />
      <span class="mist mist--lamp" />
    </div>

    <TheHeader />
    <main class="relative z-10 flex-1">
      <slot />
    </main>
    <TheFooter class="relative z-10" />
  </div>
</template>
