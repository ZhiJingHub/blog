<script setup lang="ts">
import { COVER_STATE_KEY } from '../composables/useCoverState'

const state = inject(COVER_STATE_KEY)!

const props = defineProps<{
  setTextColor: (color: string) => void
  setIconColor: (color: string) => void
  setFontSize: (size: number) => void
  setIconSize: (size: number) => void
  setCustomFont: (file: File | null | undefined) => void
  clearCustomFont: () => void
  loadSystemFonts: () => void
  selectSystemFont: (name: string) => void
}>()

const fontInput = useTemplateRef<HTMLInputElement>('fontInput')
const fontQuery = ref('')

const filteredFonts = computed(() => {
  const query = fontQuery.value.trim().toLowerCase()
  const fonts = state.font.systemFonts

  if (!query) return fonts
  return fonts.filter(font => font.toLowerCase().includes(query))
})

function onFontFile(event: Event) {
  const input = event.target as HTMLInputElement
  props.setCustomFont(input.files?.[0])
  input.value = ''
}
</script>

<template>
  <div class="space-y-4">
    <UCard>
      <template #header>
        <h3 class="font-semibold text-highlighted">文字内容</h3>
      </template>

      <div class="space-y-4">
        <UFormField label="左侧文字">
          <UInput v-model="state.text.left" placeholder="例如：ZhiJing's" class="w-full" />
        </UFormField>

        <UFormField label="右侧文字">
          <UInput v-model="state.text.right" placeholder="例如：Blog" class="w-full" />
        </UFormField>
      </div>
    </UCard>

    <UCard>
      <template #header>
        <h3 class="font-semibold text-highlighted">排版与尺寸</h3>
      </template>

      <div class="space-y-4">
        <RangeField
          label="字体大小"
          :model-value="state.text.fontSize"
          :min="20"
          :max="700"
          suffix="px"
          @update:model-value="props.setFontSize"
        />

        <RangeField
          label="图标大小"
          :model-value="state.icon.size"
          :min="20"
          :max="700"
          suffix="px"
          @update:model-value="props.setIconSize"
        />

        <RangeField
          label="文字与图标间距"
          :model-value="state.text.gap"
          :min="0"
          :max="200"
          suffix="px"
          @update:model-value="value => (state.text.gap = value)"
        />

        <RangeField
          label="图标圆角"
          :model-value="state.icon.radius"
          :min="0"
          :max="50"
          suffix="%"
          @update:model-value="value => (state.icon.radius = value)"
        />

        <RangeField
          label="字体粗细"
          :model-value="state.text.fontWeight"
          :min="100"
          :max="900"
          :step="100"
          @update:model-value="value => (state.text.fontWeight = value)"
        />

        <div class="flex items-center justify-between gap-4 rounded-lg border border-default px-3 py-2.5">
          <div>
            <p class="text-sm font-medium text-highlighted">等比缩放</p>
            <p class="text-xs text-muted">调整字号时同步缩放图标</p>
          </div>
          <USwitch v-model="state.text.linkScale" />
        </div>
      </div>
    </UCard>

    <UCard>
      <template #header>
        <div class="flex items-center justify-between gap-3">
          <h3 class="font-semibold text-highlighted">颜色</h3>
          <label class="flex cursor-pointer items-center gap-2 text-xs text-muted">
            <USwitch v-model="state.text.colorLink" size="xs" />
            颜色同步
          </label>
        </div>
      </template>

      <div class="space-y-4">
        <ColorField
          label="文字颜色"
          :model-value="state.text.color"
          @update:model-value="props.setTextColor"
        />

        <ColorField
          label="图标颜色"
          :model-value="state.icon.color"
          :disabled="state.icon.originalColor"
          @update:model-value="props.setIconColor"
        />

        <div class="flex items-center justify-between gap-4 rounded-lg border border-default px-3 py-2.5">
          <div>
            <p class="text-sm font-medium text-highlighted">保留图标原色</p>
            <p class="text-xs text-muted">开启后忽略图标颜色设置</p>
          </div>
          <USwitch v-model="state.icon.originalColor" />
        </div>
      </div>
    </UCard>

    <UCard>
      <template #header>
        <h3 class="font-semibold text-highlighted">字体</h3>
      </template>

      <div class="space-y-4">
        <input
          ref="fontInput"
          type="file"
          accept=".ttf,.otf,.woff,.woff2"
          class="hidden"
          @change="onFontFile"
        >

        <div class="flex items-center gap-2">
          <UButton
            icon="mdi:upload"
            variant="outline"
            size="sm"
            class="flex-1"
            @click="fontInput?.click()"
          >
            上传字体文件
          </UButton>
          <UButton
            v-if="state.font.customName"
            icon="mdi:close"
            color="error"
            variant="ghost"
            size="sm"
            @click="props.clearCustomFont"
          >
            移除
          </UButton>
        </div>

        <p v-if="state.font.customName" class="text-xs text-muted">
          当前字体：<span class="font-medium text-highlighted">{{ state.font.customName }}</span>
        </p>

        <div v-if="state.font.supportsLocalFonts" class="space-y-2 border-t border-default pt-4">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-medium text-highlighted">系统字体</span>
            <UButton
              v-if="state.font.systemFonts.length === 0"
              icon="mdi:folder-open"
              variant="outline"
              size="xs"
              :loading="state.font.loadingFonts"
              @click="props.loadSystemFonts"
            >
              读取字体
            </UButton>
          </div>

          <template v-if="state.font.systemFonts.length > 0">
            <UInput
              v-model="fontQuery"
              icon="mdi:magnify"
              size="sm"
              placeholder="搜索字体..."
              class="w-full"
            />

            <div class="max-h-44 overflow-y-auto rounded-lg border border-default">
              <button
                v-for="font in filteredFonts"
                :key="font"
                type="button"
                class="block w-full px-3 py-2 text-left text-sm transition-colors hover:bg-elevated/60"
                :class="state.font.customName === font ? 'bg-primary/10 font-medium text-primary' : 'text-toned'"
                :style="{ fontFamily: `'${font}', sans-serif` }"
                @click="props.selectSystemFont(font)"
              >
                {{ font }}
              </button>
            </div>
          </template>
        </div>
      </div>
    </UCard>
  </div>
</template>