<script setup lang="ts">
const props = withDefaults(defineProps<{
  count?: number | null
  uv?: number | null
  prefix?: string
  suffix?: string
  loading?: boolean
}>(), {
  count: undefined,
  uv: undefined,
  prefix: '',
  suffix: '次浏览',
  loading: false,
})

const display = computed(() => {
  if (typeof props.count !== 'number') return null

  const pageviews = `${props.prefix}${props.count.toLocaleString('zh-CN')}${props.suffix}`
  if (typeof props.uv !== 'number' || props.uv <= 0) return pageviews

  return `${pageviews} · ${props.uv.toLocaleString('zh-CN')}位访客`
})
</script>

<template>
  <span v-if="display" class="tabular-nums">{{ display }}</span>
  <span v-else-if="props.loading" class="inline-flex items-center gap-1 text-muted">
    <UIcon name="mdi:loading" class="size-3 animate-spin" />
    读取中
  </span>
</template>