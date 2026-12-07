<script setup lang="ts">
const props = withDefaults(defineProps<{
  code?: string
  language?: string
  filename?: string
  highlights?: number[]
  meta?: string
  class?: string
}>(), {
  code: '',
  language: 'text',
  filename: undefined,
  highlights: undefined,
  meta: undefined,
  class: undefined,
})

const copied = ref(false)
let resetTimer: ReturnType<typeof setTimeout> | undefined

const isMermaid = computed(() => props.language === 'mermaid')
const languageLabel = computed(() => props.language === 'text' ? 'text' : props.language)

async function copyCode() {
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true

    clearTimeout(resetTimer)
    resetTimer = setTimeout(() => {
      copied.value = false
    }, 2000)
  }
  catch {
    copied.value = false
  }
}

onBeforeUnmount(() => clearTimeout(resetTimer))
</script>

<template>
  <div v-if="isMermaid" class="not-prose my-6">
    <ClientOnly>
      <MermaidBlock :code="props.code" />

      <template #fallback>
        <pre class="overflow-x-auto rounded-lg border border-default bg-elevated p-4 text-sm"><code>{{ props.code }}</code></pre>
      </template>
    </ClientOnly>
  </div>

  <div v-else class="not-prose group relative my-5 overflow-hidden rounded-lg border border-default bg-elevated">
    <div class="flex items-center justify-between gap-3 border-b border-default px-3 py-1.5">
      <span class="inline-flex min-w-0 items-center gap-1.5">
        <UIcon
          v-if="props.filename"
          name="mdi:file-code-outline"
          class="size-4 shrink-0 text-muted"
        />
        <span v-if="props.filename" class="truncate text-xs font-medium text-toned">{{ props.filename }}</span>
        <span class="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] tracking-wide text-muted">
          {{ languageLabel }}
        </span>
      </span>

      <UButton
        :icon="copied ? 'mdi:check' : 'mdi:content-copy'"
        :label="copied ? '已复制' : '复制'"
        :color="copied ? 'primary' : 'neutral'"
        variant="ghost"
        size="xs"
        :aria-label="copied ? '已复制代码' : '复制代码'"
        @click="copyCode"
      />
    </div>

    <pre
      :class="props.class"
      class="overflow-x-auto p-4 text-[13px] leading-6"
      style="tab-size: 2;"
    ><slot /></pre>
  </div>
</template>