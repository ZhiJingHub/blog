<script setup lang="ts">
const props = withDefaults(defineProps<{
  count?: number | null
  prefix?: string
  suffix?: string
  loading?: boolean
}>(), {
  count: undefined,
  prefix: '',
  suffix: '次浏览',
  loading: false,
})

const display = computed(() => {
  if (typeof props.count !== 'number') return null

  return `${props.prefix}${props.count.toLocaleString('zh-CN')}${props.suffix}`
})
</script>

<template>
  <span v-if="display" class="tabular-nums">{{ display }}</span>
  <span v-else-if="props.loading" class="inline-flex items-center gap-1 text-muted">
    <UIcon name="mdi:loading" class="size-3 animate-spin" />
    读取中
  </span>
</template>