<script setup lang="ts">
const props = defineProps<{
  code: string
}>()

const colorMode = useColorMode()
const svg = ref('')
const error = ref('')
const rendering = ref(true)

let renderId = 0

async function renderDiagram() {
  if (!props.code.trim()) return

  rendering.value = true
  error.value = ''

  try {
    const mermaid = (await import('mermaid')).default

    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: colorMode.value === 'dark' ? 'dark' : 'default',
      fontFamily: 'inherit',
    })

    const id = `mermaid-${Date.now()}-${renderId++}`
    const result = await mermaid.render(id, props.code)

    svg.value = result.svg
  }
  catch (cause) {
    error.value = cause instanceof Error ? cause.message : String(cause)
    svg.value = ''
  }
  finally {
    rendering.value = false
  }
}

onMounted(renderDiagram)

watch([() => props.code, colorMode], renderDiagram, { flush: 'post' })
</script>

<template>
  <div class="mermaid-rendered my-6 flex justify-center overflow-x-auto">
    <div v-if="rendering" class="flex items-center gap-2 py-6 text-sm text-muted">
      <UIcon name="mdi:loading" class="size-4 animate-spin" />
      正在渲染图表...
    </div>

    <UAlert
      v-else-if="error"
      color="error"
      icon="mdi:alert-circle-outline"
      title="Mermaid 图表渲染失败"
      :description="error"
    />

    <!-- eslint-disable-next-line vue/no-v-html -- mermaid 已启用 securityLevel: strict -->
    <div v-else v-html="svg" />
  </div>
</template>