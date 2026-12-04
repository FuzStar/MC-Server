<template>
  <div class="flex min-h-screen flex-col bg-default text-highlighted">
    <TheHeader />
    <main class="flex-1">
      <slot />
    </main>
    <TheFooter />
  </div>
</template>
