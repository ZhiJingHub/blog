<script setup lang="ts">
import { COVER_STATE_KEY } from '../composables/useCoverState'

const state = inject(COVER_STATE_KEY)!

const props = defineProps<{
  isDragOver: boolean
  handleFileInput: (event: Event) => void
  handleDragOver: (event: DragEvent) => void
  handleDragLeave: (event: DragEvent) => void
  handleDrop: (event: DragEvent) => void
  clearBackground: () => void
}>()

const backgroundInput = useTemplateRef<HTMLInputElement>('backgroundInput')
</script>

<template>
  <div class="space-y-4">
    <UCard>
      <template #header>
        <h3 class="font-semibold text-highlighted">背景图片</h3>
      </template>

      <div class="space-y-4">
        <input
          ref="backgroundInput"
          type="file"
          accept="image/*"
          class="hidden"
          @change="props.handleFileInput"
        >

        <div
          class="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors"
          :class="props.isDragOver ? 'border-primary bg-primary/10' : 'border-default hover:border-primary/60 hover:bg-elevated/40'"
          @click="backgroundInput?.click()"
          @dragover="props.handleDragOver"
          @dragleave="props.handleDragLeave"
          @drop="props.handleDrop"
        >
          <UIcon name="mdi:image-plus" class="size-6 text-muted" />
          <div>
            <p class="text-sm font-medium text-highlighted">
              {{ props.isDragOver ? '松开即可上传' : state.background.image ? '点击或拖拽更换背景图' : '点击或拖拽上传背景图' }}
            </p>
            <p class="mt-0.5 text-xs text-muted">
              上传后可在画布上拖拽移动、滚轮或双指缩放
            </p>
          </div>
        </div>

        <div v-if="state.background.image" class="space-y-4">
          <div class="flex items-center justify-between gap-2 rounded-lg bg-elevated/50 px-3 py-2">
            <span class="truncate text-xs text-toned">{{ state.background.imageName }}</span>
            <UButton
              icon="mdi:delete"
              color="error"
              variant="ghost"
              size="xs"
              @click="props.clearBackground"
            >
              移除
            </UButton>
          </div>

          <RangeField
            v-model="state.background.blur"
            label="模糊"
            :min="0"
            :max="20"
            suffix="px"
          />

          <RangeField
            v-model="state.background.opacity"
            label="不透明度"
            :min="0"
            :max="1"
            :step="0.01"
          />

          <RangeField
            v-model="state.background.scale"
            label="缩放"
            :min="0.1"
            :max="10"
            :step="0.05"
            suffix="x"
          />
        </div>
      </div>
    </UCard>

    <UCard>
      <template #header>
        <h3 class="font-semibold text-highlighted">背景颜色</h3>
      </template>

      <div class="space-y-4">
        <ColorField
          v-model="state.background.color"
          label="颜色"
        />

        <RangeField
          v-model="state.background.colorOpacity"
          label="不透明度"
          :min="0"
          :max="1"
          :step="0.01"
        />
      </div>
    </UCard>

    <UAlert
      color="neutral"
      variant="subtle"
      icon="mdi:information-outline"
      title="画布交互"
      description="有背景图时，直接在预览画布上拖拽移动，滚轮缩放，触屏支持双指缩放。"
    />
  </div>
</template>