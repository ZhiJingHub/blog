<template>
  <div>
    <div class="flex min-h-screen flex-col">
      <AppHeader />

      <UMain class="flex-1">
        <slot />
      </UMain>

      <AppFooter />
    </div>

    <BackToTop />

    <GlobalSearch />
  </div>
</template>