<script setup lang="ts">
import {
  COVER_PRESETS,
  COVER_STATE_KEY,
  useCoverState,
} from '../composables/useCoverState'
import { useCoverInteraction } from '../composables/useCoverInteraction'
import { useCoverExport } from '../composables/useCoverExport'

const {
  state,
  activeRatios,
  visualRatios,
  canvasWidth,
  canvasHeight,
  iconSvg,
  iconResults,
  iconSearching,
  iconError,
  selectIcon,
  setLocalIcon,
  clearLocalIcon,
  setBackgroundFile,
  clearBackground,
  setCustomFont,
  clearCustomFont,
  loadSystemFonts,
  selectSystemFont,
  getFontDataUrl,
  setTextColor,
  setIconColor,
  setFontSize,
  setIconSize,
  toggleRatio,
  updateShadow,
  applyPreset,
  resetAll,
} = useCoverState()

provide(COVER_STATE_KEY, state)

const {
  isDragging,
  isDragOver,
  handlePointerDown,
  handlePointerMove,
  handlePointerUp,
  handleWheel,
  handleDragOver,
  handleDragLeave,
  handleDrop,
  handleFileInput,
} = useCoverInteraction(state, { setBackgroundFile })

const svgElement = ref<SVGSVGElement>()

const {
  isExporting,
  exportStatus,
  canExport,
  exportCovers,
} = useCoverExport({
  state,
  getSvg: () => svgElement.value,
  getCanvasWidth: () => canvasWidth.value,
  getCanvasHeight: () => canvasHeight.value,
  getFontDataUrl,
})

const tab = ref('text')

const tabUi = { label: 'max-sm:hidden', trigger: 'max-sm:px-0' }

const tabs = [
  { label: '文本', icon: 'mdi:format-text', value: 'text', slot: 'text', ui: tabUi },
  { label: '图标', icon: 'mdi:image-outline', value: 'icon', slot: 'icon', ui: tabUi },
  { label: '背景', icon: 'mdi:image-area', value: 'background', slot: 'background', ui: tabUi },
  { label: '样式', icon: 'mdi:palette-outline', value: 'style', slot: 'style', ui: tabUi },
  { label: '导出', icon: 'mdi:cog-outline', value: 'export', slot: 'export', ui: tabUi },
]

onMounted(() => {
  state.font.supportsLocalFonts = 'queryLocalFonts' in window
})
</script>

<template>
  <div class="overflow-hidden rounded-xl border border-default bg-default">
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-default bg-elevated/30 px-3 py-2">
      <div class="flex flex-wrap items-center gap-1">
        <span class="px-2 text-xs text-muted">预设</span>
        <UButton
          v-for="preset in COVER_PRESETS"
          :key="preset.id"
          :label="preset.label"
          :title="preset.description"
          size="xs"
          :variant="state.preset === preset.id ? 'solid' : 'ghost'"
          :color="state.preset === preset.id ? 'primary' : 'neutral'"
          class="rounded-full"
          @click="applyPreset(preset.id)"
        />
      </div>

      <UButton
        icon="mdi:refresh"
        label="重置"
        color="neutral"
        variant="ghost"
        size="xs"
        @click="resetAll"
      />
    </div>

    <div class="grid items-start lg:grid-cols-[minmax(0,1fr)_430px]">
      <div class="bg-elevated/20 p-4 sm:p-6">
        <CoverCanvas
          v-model:svg="svgElement"
          :state="state"
          :canvas-width="canvasWidth"
          :canvas-height="canvasHeight"
          :visual-ratios="visualRatios"
          :icon-svg="iconSvg"
          :is-dragging="isDragging"
          :on-pointer-down="handlePointerDown"
          :on-pointer-move="handlePointerMove"
          :on-pointer-up="handlePointerUp"
          :on-wheel="handleWheel"
        />

        <div class="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
          <span>实时预览 · {{ canvasWidth }} × {{ canvasHeight }} px</span>
          <span>{{ activeRatios.length }} 个导出比例</span>
        </div>

        <UButton
          block
          size="lg"
          icon="mdi:download"
          :loading="isExporting"
          :disabled="!canExport"
          class="mt-3"
          @click="exportCovers"
        >
          {{ isExporting ? '导出中...' : '导出图片' }}
        </UButton>

        <UAlert
          v-if="exportStatus"
          class="mt-3"
          :color="exportStatus.type === 'success' ? 'success' : 'error'"
          variant="subtle"
          :icon="exportStatus.type === 'success' ? 'mdi:check-circle' : 'mdi:close-circle'"
          :description="exportStatus.message"
        />
      </div>

      <div class="min-w-0 border-t border-default p-4 lg:border-t-0 lg:border-s lg:max-h-[calc(100vh-13rem)] lg:overflow-y-auto">
        <UTabs
          v-model="tab"
          :items="tabs"
          :ui="{ list: 'w-full', trigger: 'flex-1 justify-center px-1.5 text-xs' }"
        >
          <template #text>
            <CoverTextPanel
              :set-text-color="setTextColor"
              :set-icon-color="setIconColor"
              :set-font-size="setFontSize"
              :set-icon-size="setIconSize"
              :set-custom-font="setCustomFont"
              :clear-custom-font="clearCustomFont"
              :load-system-fonts="loadSystemFonts"
              :select-system-font="selectSystemFont"
            />
          </template>

          <template #icon>
            <CoverIconPanel
              :icon-svg="iconSvg"
              :icon-results="iconResults"
              :icon-searching="iconSearching"
              :icon-error="iconError"
              :select-icon="selectIcon"
              :set-local-icon="setLocalIcon"
              :clear-local-icon="clearLocalIcon"
            />
          </template>

          <template #background>
            <CoverBackgroundPanel
              :is-drag-over="isDragOver"
              :handle-file-input="handleFileInput"
              :handle-drag-over="handleDragOver"
              :handle-drag-leave="handleDragLeave"
              :handle-drop="handleDrop"
              :clear-background="clearBackground"
            />
          </template>

          <template #style>
            <CoverStylePanel
              :update-shadow="updateShadow"
            />
          </template>

          <template #export>
            <CoverExportPanel
              :canvas-width="canvasWidth"
              :canvas-height="canvasHeight"
              :active-ratios="activeRatios"
              :is-exporting="isExporting"
              :export-status="exportStatus"
              :can-export="canExport"
              :export-covers="exportCovers"
              :toggle-ratio="toggleRatio"
            />
          </template>
        </UTabs>
      </div>
    </div>
  </div>
</template>