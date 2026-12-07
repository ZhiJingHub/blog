<script setup lang="ts">
const props = withDefaults(defineProps<{
  label: string
  modelValue: number
  min?: number
  max?: number
  step?: number
  suffix?: string
}>(), {
  min: 0,
  max: 100,
  step: 1,
  suffix: '',
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

function update(value: number | number[] | undefined) {
  emit('update:modelValue', Array.isArray(value) ? value[0] ?? props.min : value ?? props.min)
}
</script>

<template>
  <UFormField :label="`${props.label}：${props.modelValue}${props.suffix}`">
    <USlider
      :model-value="props.modelValue"
      :min="props.min"
      :max="props.max"
      :step="props.step"
      class="mt-1.5"
      @update:model-value="update"
    />
  </UFormField>
</template>