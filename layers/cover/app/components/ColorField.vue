<script setup lang="ts">
const props = defineProps<{
  label: string
  modelValue: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function update(value: string) {
  emit('update:modelValue', value)
}
</script>

<template>
  <UFormField :label="props.label">
    <div class="flex items-center gap-2">
      <input
        type="color"
        :value="props.modelValue"
        :disabled="props.disabled"
        class="size-9 shrink-0 cursor-pointer rounded-md border border-default bg-transparent p-0.5 disabled:cursor-not-allowed disabled:opacity-50"
        @input="update(($event.target as HTMLInputElement).value)"
      >
      <UInput
        :model-value="props.modelValue"
        :disabled="props.disabled"
        size="sm"
        class="w-28 font-mono"
        @update:model-value="value => update(String(value ?? ''))"
      />
    </div>
  </UFormField>
</template>