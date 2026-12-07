<script setup lang="ts">
import type { CoverState, RatioOption } from '../composables/useCoverState'

const props = defineProps<{
  state: CoverState
  canvasWidth: number
  canvasHeight: number
  visualRatios: RatioOption[]
  iconSvg: string
  isDragging: boolean
  onPointerDown: (event: PointerEvent) => void
  onPointerMove: (event: PointerEvent) => void
  onPointerUp: (event: PointerEvent) => void
  onWheel: (event: WheelEvent) => void
}>()

const svgValue = defineModel<SVGSVGElement | undefined>('svg', { default: undefined })
const svgElement = useTemplateRef<SVGSVGElement>('svgElement')

watchEffect(() => {
  svgValue.value = svgElement.value ?? undefined
})

const iconVisible = computed(() => {
  return props.state.icon.show && Boolean(props.iconSvg || props.state.icon.localUrl)
})

const guides = computed(() => {
  return props.visualRatios
    .map((ratio) => {
      const width = Math.round(props.canvasHeight * (ratio.w / ratio.h))
      if (width >= props.canvasWidth) return null
      return { label: ratio.label, x: (props.canvasWidth - width) / 2, width }
    })
    .filter((guide): guide is { label: string; x: number; width: number } => guide !== null)
})

const backgroundImageTransform = computed(() => {
  const centerX = props.canvasWidth / 2
  const centerY = props.canvasHeight / 2
  return `translate(${centerX}, ${centerY}) scale(${props.state.background.scale}) translate(${-centerX}, ${-centerY})`
})

const textStyle = computed(() => ({
  fontSize: `${props.state.text.fontSize}px`,
  color: props.state.text.color,
  textShadow: `${props.state.shadows.text.x}px ${props.state.shadows.text.y}px ${props.state.shadows.text.blur}px ${hexToRgba(props.state.shadows.text.color, props.state.shadows.text.alpha)}`,
  lineHeight: 1,
  whiteSpace: 'nowrap' as const,
}))

const iconBackgroundStyle = computed(() => {
  const { bg } = props.state.icon
  return {
    width: `${props.state.icon.size + bg.padding * 2}px`,
    height: `${props.state.icon.size + bg.padding * 2}px`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    backgroundColor: bg.enabled ? hexToRgba(bg.color, bg.opacity) : 'transparent',
    backdropFilter: bg.enabled && bg.blur > 0 ? `blur(${bg.blur}px)` : 'none',
    WebkitBackdropFilter: bg.enabled && bg.blur > 0 ? `blur(${bg.blur}px)` : 'none',
    borderRadius: bg.enabled ? `${bg.radius}%` : '0',
  }
})

const iconWrapperStyle = computed(() => ({
  width: `${props.state.icon.size}px`,
  height: `${props.state.icon.size}px`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  color: props.state.icon.color,
  filter: `drop-shadow(${props.state.shadows.icon.x}px ${props.state.shadows.icon.y}px ${props.state.shadows.icon.blur}px ${hexToRgba(props.state.shadows.icon.color, props.state.shadows.icon.alpha)})`,
  borderRadius: `${props.state.icon.radius}%`,
  overflow: 'hidden',
}))

const cursor = computed(() => {
  if (!props.state.background.image) return 'default'
  return props.isDragging ? 'grabbing' : 'grab'
})
</script>

<template>
  <div
    class="cover-preview relative w-full touch-none overflow-hidden rounded-xl border border-default bg-default shadow-sm select-none"
    :style="{ cursor }"
    @pointerdown="props.onPointerDown"
    @pointermove="props.onPointerMove"
    @pointerup="props.onPointerUp"
    @pointercancel="props.onPointerUp"
    @pointerleave="props.onPointerUp"
    @wheel="props.onWheel"
  >
    <svg
      ref="svgElement"
      :viewBox="`0 0 ${props.canvasWidth} ${props.canvasHeight}`"
      xmlns="http://www.w3.org/2000/svg"
      class="block h-auto w-full"
      :style="{ aspectRatio: `${props.canvasWidth} / ${props.canvasHeight}` }"
    >
      <rect
        class="cover-bg-fill"
        width="100%"
        height="100%"
        :fill="hexToRgba(props.state.background.color, props.state.background.colorOpacity)"
      />

      <image
        v-if="props.state.background.image"
        class="cover-bg-image"
        :href="props.state.background.image"
        x="0"
        y="0"
        :width="props.canvasWidth"
        :height="props.canvasHeight"
        :transform="backgroundImageTransform"
        preserveAspectRatio="xMidYMid slice"
        :style="{
          filter: `blur(${props.state.background.blur}px)`,
          opacity: props.state.background.opacity,
        }"
      />

      <foreignObject
        x="0"
        y="0"
        :width="props.canvasWidth"
        :height="props.canvasHeight"
        style="pointer-events: none;"
      >
        <div
          xmlns="http://www.w3.org/1999/xhtml"
          :style="{
            width: `${props.canvasWidth}px`,
            height: `${props.canvasHeight}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: `${props.state.text.gap}px`,
            fontFamily: props.state.font.customName || 'system-ui, sans-serif',
            fontWeight: props.state.text.fontWeight,
          }"
        >
          <span v-if="props.state.text.left" :style="textStyle">{{ props.state.text.left }}</span>

          <div v-if="iconVisible" :style="iconBackgroundStyle">
            <div :style="iconWrapperStyle">
              <img
                v-if="props.state.icon.localUrl"
                :src="props.state.icon.localUrl"
                alt=""
                class="cover-icon-img"
                style="width: 100%; height: 100%; object-fit: contain;"
              >
              <!-- eslint-disable-next-line vue/no-v-html -- 图标 SVG 来自 Iconify 且仅用于本地画布渲染 -->
              <div v-else class="flex size-full items-center justify-center" v-html="props.iconSvg" />
            </div>
          </div>

          <span v-if="props.state.text.right" :style="textStyle">{{ props.state.text.right }}</span>
        </div>
      </foreignObject>

      <g v-for="guide in guides" :key="guide.label" class="cover-guide">
        <rect
          :x="guide.x"
          y="0.5"
          :width="guide.width"
          :height="props.canvasHeight - 1"
          fill="none"
          stroke="rgba(128, 128, 128, 0.65)"
          stroke-width="1.5"
          stroke-dasharray="10 8"
        />
      </g>

      <rect
        class="cover-border"
        x="0.5"
        y="0.5"
        :width="props.canvasWidth - 1"
        :height="props.canvasHeight - 1"
        fill="none"
        stroke="rgba(128, 128, 128, 0.35)"
        stroke-width="1"
      />
    </svg>
  </div>
</template>