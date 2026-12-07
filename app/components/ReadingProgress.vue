<script setup lang="ts">
const progress = ref(0)
let frame = 0

function update() {
  const documentElement = document.documentElement
  const max = documentElement.scrollHeight - documentElement.clientHeight
  progress.value = max > 0
    ? Math.min(100, Math.max(0, (documentElement.scrollTop / max) * 100))
    : 0
}

function onScroll() {
  if (frame) return

  frame = requestAnimationFrame(() => {
    frame = 0
    update()
  })
}

onMounted(() => {
  update()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <div
    v-show="progress > 0"
    class="fixed inset-x-0 top-[var(--ui-header-height,4rem)] z-30 h-0.5 bg-elevated"
    aria-hidden="true"
  >
    <div
      class="h-full bg-primary transition-[width] duration-100 ease-out"
      :style="{ width: `${progress}%` }"
    />
  </div>
</template>