<script setup lang="ts">
import type { ShadowConfig, ShadowTarget } from '../composables/useCoverState'
import { COVER_STATE_KEY } from '../composables/useCoverState'

const state = inject(COVER_STATE_KEY)!

const props = defineProps<{
  updateShadow: (key: keyof ShadowConfig, value: string | number) => void
}>()

const targets: { value: ShadowTarget; label: string; icon: string }[] = [
  { value: 'both', label: '全部', icon: 'mdi:layers' },
  { value: 'text', label: '文字', icon: 'mdi:format-text' },
  { value: 'icon', label: '图标', icon: 'mdi:star' },
]

const current = computed(() => {
  return state.shadows.target === 'icon' ? state.shadows.icon : state.shadows.text
})

function updateNumber(key: keyof ShadowConfig, value: number | undefined) {
  props.updateShadow(key, Number(value ?? 0))
}
</script>

<template>
  <div class="space-y-4">
    <UCard>
      <template #header>
        <div class="flex items-center justify-between gap-3">
          <h3 class="font-semibold text-highlighted">阴影</h3>
          <div class="flex rounded-lg border border-default p-0.5">
            <UButton
              v-for="target in targets"
              :key="target.value"
              :icon="target.icon"
              :variant="state.shadows.target === target.value ? 'solid' : 'ghost'"
              :color="state.shadows.target === target.value ? 'primary' : 'neutral'"
              size="xs"
              square
              :aria-label="target.label"
              :title="target.label"
              @click="state.shadows.target = target.value"
            />
          </div>
        </div>
      </template>

      <div class="space-y-4">
        <ColorField
          label="阴影颜色"
          :model-value="current.color"
          @update:model-value="value => props.updateShadow('color', value)"
        />

        <div class="grid grid-cols-3 gap-3">
          <UFormField label="水平偏移">
            <UInputNumber
              :model-value="current.x"
              :step="1"
              class="w-full"
              @update:model-value="value => updateNumber('x', value)"
            />
          </UFormField>

          <UFormField label="垂直偏移">
            <UInputNumber
              :model-value="current.y"
              :step="1"
              class="w-full"
              @update:model-value="value => updateNumber('y', value)"
            />
          </UFormField>

          <UFormField label="模糊">
            <UInputNumber
              :model-value="current.blur"
              :min="0"
              :step="1"
              class="w-full"
              @update:model-value="value => updateNumber('blur', value)"
            />
          </UFormField>
        </div>

        <RangeField
          label="不透明度"
          :model-value="current.alpha"
          :min="0"
          :max="1"
          :step="0.01"
          @update:model-value="value => props.updateShadow('alpha', value)"
        />
      </div>
    </UCard>

    <UAlert
      color="neutral"
      variant="subtle"
      icon="mdi:information-outline"
      title="阴影作用范围"
      description="选择「全部」时，修改会同时应用到文字和图标；选择「文字」或「图标」则只调整对应对象。"
    />
  </div>
</template>