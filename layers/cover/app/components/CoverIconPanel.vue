<script setup lang="ts">
import { COVER_STATE_KEY } from '../composables/useCoverState'

const state = inject(COVER_STATE_KEY)!

const props = defineProps<{
  iconSvg: string
  iconResults: string[]
  iconSearching: boolean
  iconError: string
  selectIcon: (name: string) => void
  setLocalIcon: (file: File | null | undefined) => void
  clearLocalIcon: () => void
}>()

const iconInput = useTemplateRef<HTMLInputElement>('iconInput')

function onIconFile(event: Event) {
  const input = event.target as HTMLInputElement
  props.setLocalIcon(input.files?.[0])
  input.value = ''
}

function iconUrl(name: string): string {
  const [prefix, icon] = name.split(':')
  return `https://api.iconify.design/${prefix}/${icon}.svg`
}

const currentPreview = computed(() => {
  if (state.icon.localUrl) return ''
  return props.iconSvg
})
</script>

<template>
  <div class="space-y-4">
    <UCard>
      <template #header>
        <div class="flex items-center justify-between gap-3">
          <h3 class="font-semibold text-highlighted">图标</h3>
          <label class="flex cursor-pointer items-center gap-2 text-xs text-muted">
            <USwitch v-model="state.icon.show" size="xs" />
            显示图标
          </label>
        </div>
      </template>

      <div class="space-y-4">
        <div class="flex items-center gap-3 rounded-lg border border-default bg-elevated/40 p-3">
          <div class="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-default">
            <img
              v-if="state.icon.localUrl"
              :src="state.icon.localUrl"
              alt=""
              class="size-full object-contain"
            >
            <!-- eslint-disable-next-line vue/no-v-html -- 图标 SVG 来自 Iconify -->
            <div v-else-if="currentPreview" class="size-10" :style="{ color: state.icon.color }" v-html="currentPreview" />
            <UIcon v-else name="mdi:image-off-outline" class="size-6 text-muted" />
          </div>

          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-highlighted">
              {{ state.icon.localUrl ? state.icon.localName : state.icon.name || '未选择图标' }}
            </p>
            <p v-if="props.iconError" class="mt-1 text-xs text-error">
              {{ props.iconError }}
            </p>
            <UButton
              v-if="state.icon.localUrl"
              icon="mdi:close"
              color="error"
              variant="ghost"
              size="xs"
              class="mt-1"
              @click="props.clearLocalIcon"
            >
              移除本地图标
            </UButton>
          </div>
        </div>

        <input
          ref="iconInput"
          type="file"
          accept="image/*"
          class="hidden"
          @change="onIconFile"
        >

        <div class="flex gap-2">
          <UButton
            icon="mdi:upload"
            variant="outline"
            size="sm"
            class="flex-1"
            @click="iconInput?.click()"
          >
            上传本地图标
          </UButton>
        </div>

        <UFormField label="搜索 Iconify 图标">
          <UInput
            v-model="state.icon.searchQuery"
            icon="mdi:magnify"
            placeholder="例如：github、react、svelte..."
            class="w-full"
            :loading="props.iconSearching"
          />
        </UFormField>

        <div v-if="props.iconResults.length > 0" class="max-h-52 overflow-y-auto rounded-lg border border-default p-2">
          <div class="grid grid-cols-6 gap-1.5">
            <button
              v-for="icon in props.iconResults"
              :key="icon"
              type="button"
              class="flex aspect-square items-center justify-center rounded-md border p-1.5 transition-colors hover:bg-elevated"
              :class="state.icon.name === icon ? 'border-primary bg-primary/10' : 'border-default'"
              :title="icon"
              @click="props.selectIcon(icon)"
            >
              <img :src="iconUrl(icon)" :alt="icon" class="size-full" loading="lazy">
            </button>
          </div>
        </div>

        <p v-else-if="state.icon.searchQuery && !props.iconSearching" class="text-xs text-muted">
          没有找到匹配的图标。
        </p>
      </div>
    </UCard>

    <UCard>
      <template #header>
        <div class="flex items-center justify-between gap-3">
          <h3 class="font-semibold text-highlighted">图标背景</h3>
          <USwitch v-model="state.icon.bg.enabled" size="xs" />
        </div>
      </template>

      <div v-if="state.icon.bg.enabled" class="space-y-4">
        <ColorField
          v-model="state.icon.bg.color"
          label="背景颜色"
        />

        <RangeField
          v-model="state.icon.bg.padding"
          label="内边距"
          :min="0"
          :max="100"
          suffix="px"
        />

        <RangeField
          v-model="state.icon.bg.radius"
          label="圆角"
          :min="0"
          :max="50"
          suffix="%"
        />

        <RangeField
          v-model="state.icon.bg.blur"
          label="模糊"
          :min="0"
          :max="20"
          suffix="px"
        />

        <RangeField
          v-model="state.icon.bg.opacity"
          label="不透明度"
          :min="0"
          :max="1"
          :step="0.01"
          suffix=""
        />
      </div>

      <p v-else class="text-sm text-muted">
        开启后可为图标添加圆角背景、内边距与毛玻璃效果。
      </p>
    </UCard>
  </div>
</template>