<template>
  <div class="relative min-h-screen">
    <slot />

    <div class="fixed top-4 right-4 z-50">
      <UColorModeButton />
    </div>

    <AppFooter />

    <BackToTop />
  </div>
</template>