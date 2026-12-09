<script setup lang="ts">
import type { WalineInstance } from '@waline/client'
import '@waline/client/style'

const props = defineProps<{
  path: string
}>()

const config = useRuntimeConfig()
const container = ref<HTMLElement | null>(null)
let instance: WalineInstance | null = null
let disposed = false

onMounted(async () => {
  const { init } = await import('@waline/client')

  if (disposed || !container.value || instance) return

  instance = init({
    el: container.value,
    serverURL: config.public.walineServerUrl,
    path: props.path,
    lang: 'zh-CN',
    dark: 'html.dark',
    pageview: false,
  })
})

watch(
  () => props.path,
  (path) => instance?.update({ path }),
)

onBeforeUnmount(() => {
  disposed = true
  instance?.destroy()
  instance = null
})
</script>

<template>
  <section
    class="mt-16 border-t border-default pt-10"
    aria-label="评论区"
  >
    <div ref="container" class="min-w-0" />
  </section>
</template>