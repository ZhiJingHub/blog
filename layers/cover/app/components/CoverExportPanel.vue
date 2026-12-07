<script setup lang="ts">
import type { RatioOption } from '../composables/useCoverState'
import { COVER_STATE_KEY } from '../composables/useCoverState'
import type { ExportStatus } from '../composables/useCoverExport'

const state = inject(COVER_STATE_KEY)!

const props = defineProps<{
  canvasWidth: number
  canvasHeight: number
  activeRatios: RatioOption[]
  isExporting: boolean
  exportStatus: ExportStatus | null
  canExport: boolean
  exportCovers: () => void
  toggleRatio: (label: string) => void
}>()

const scales = [1, 2, 3, 4]

function ratioPixelWidth(ratio: RatioOption): number {
  return Math.round(props.canvasHeight * (ratio.w / ratio.h))
}

function toggleScale(scale: number) {
  const selected = state.exportConfig.scales
  state.exportConfig.scales = selected.includes(scale)
    ? selected.filter(item => item !== scale).sort((a, b) => a - b)
    : [...selected, scale].sort((a, b) => a - b)
}
</script>

<template>
  <div class="space-y-4">
    <UCard>
      <template #header>
        <h3 class="font-semibold text-highlighted">画板比例</h3>
      </template>

      <div class="grid grid-cols-2 gap-2">
        <button
          v-for="ratio in state.ratios"
          :key="ratio.label"
          type="button"
          class="flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors"
          :class="ratio.checked ? 'border-primary bg-primary/10' : 'border-default hover:bg-elevated/50'"
          @click="props.toggleRatio(ratio.label)"
        >
          <span class="flex items-center gap-2">
            <UIcon
              :name="ratio.checked ? 'mdi:checkbox-marked' : 'mdi:checkbox-blank-outline'"
              class="size-4"
              :class="ratio.checked ? 'text-primary' : 'text-muted'"
            />
            <span class="font-mono text-sm font-medium text-highlighted">{{ ratio.label }}</span>
          </span>
          <span class="text-[11px] text-muted">{{ ratioPixelWidth(ratio) }}×{{ props.canvasHeight }}</span>
        </button>
      </div>

      <p class="mt-3 text-xs text-muted">
        当前画布：{{ props.canvasWidth }} × {{ props.canvasHeight }} px
        <span v-if="props.activeRatios.length === 0" class="text-warning">（请至少选择一个比例）</span>
      </p>
    </UCard>

    <UCard>
      <template #header>
        <h3 class="font-semibold text-highlighted">导出设置</h3>
      </template>

      <div class="space-y-4">
        <UFormField label="文件名">
          <UInput v-model="state.exportConfig.filename" class="w-full" />
        </UFormField>

        <UFormField label="格式">
          <div class="grid grid-cols-2 gap-2">
            <UButton
              label="PNG"
              icon="mdi:image"
              :variant="state.exportConfig.format === 'png' ? 'solid' : 'outline'"
              color="primary"
              class="justify-center"
              @click="state.exportConfig.format = 'png'"
            />
            <UButton
              label="SVG"
              icon="mdi:file-code"
              :variant="state.exportConfig.format === 'svg' ? 'solid' : 'outline'"
              color="primary"
              class="justify-center"
              @click="state.exportConfig.format = 'svg'"
            />
          </div>
        </UFormField>

        <UFormField v-if="state.exportConfig.format === 'png'" label="缩放倍率">
          <div class="grid grid-cols-4 gap-2">
            <button
              v-for="scale in scales"
              :key="scale"
              type="button"
              class="flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-sm transition-colors"
              :class="state.exportConfig.scales.includes(scale) ? 'border-primary bg-primary/10 text-primary' : 'border-default text-toned hover:bg-elevated/50'"
              @click="toggleScale(scale)"
            >
              <UIcon
                :name="state.exportConfig.scales.includes(scale) ? 'mdi:checkbox-marked' : 'mdi:checkbox-blank-outline'"
                class="size-3.5"
              />
              <span class="font-mono">{{ scale }}x</span>
            </button>
          </div>
        </UFormField>

        <div class="flex items-center justify-between gap-4 rounded-lg border border-default px-3 py-2.5">
          <div>
            <p class="text-sm font-medium text-highlighted">背景透明</p>
            <p class="text-xs text-muted">移除背景颜色填充，仅保留内容</p>
          </div>
          <USwitch v-model="state.exportConfig.transparentBg" />
        </div>

        <UButton
          block
          size="lg"
          icon="mdi:download"
          :loading="props.isExporting"
          :disabled="!props.canExport"
          @click="props.exportCovers"
        >
          {{ props.isExporting ? '导出中...' : '导出图片' }}
        </UButton>

        <UAlert
          v-if="props.exportStatus"
          :color="props.exportStatus.type === 'success' ? 'success' : 'error'"
          variant="subtle"
          :icon="props.exportStatus.type === 'success' ? 'mdi:check-circle' : 'mdi:close-circle'"
          :description="props.exportStatus.message"
        />

        <p class="text-xs text-muted">
          选择多个比例或倍率时会依次下载多个文件。若浏览器拦截多文件下载，请允许本站下载；若 PNG 导出受浏览器限制，可切换为 SVG。
        </p>
      </div>
    </UCard>
  </div>
</template>