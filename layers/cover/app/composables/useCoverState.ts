import type { InjectionKey } from 'vue'

export const COVER_BASE_HEIGHT = 600

export type ShadowTarget = 'both' | 'text' | 'icon'
export type ExportFormat = 'png' | 'svg'

export const COVER_STATE_KEY: InjectionKey<CoverState> = Symbol('cover-state')

export interface RatioOption {
  label: string
  w: number
  h: number
  checked: boolean
}

export interface ShadowConfig {
  x: number
  y: number
  blur: number
  color: string
  alpha: number
}

export interface CoverState {
  ratios: RatioOption[]
  text: {
    left: string
    right: string
    fontSize: number
    fontWeight: number
    gap: number
    color: string
    colorLink: boolean
    linkScale: boolean
  }
  background: {
    color: string
    colorOpacity: number
    image: string | null
    imageName: string
    x: number
    y: number
    scale: number
    blur: number
    opacity: number
  }
  icon: {
    show: boolean
    name: string
    localUrl: string | null
    localName: string
    size: number
    radius: number
    color: string
    originalColor: boolean
    searchQuery: string
    bg: {
      enabled: boolean
      color: string
      opacity: number
      blur: number
      padding: number
      radius: number
    }
  }
  font: {
    customName: string
    customUrl: string | null
    systemFonts: string[]
    supportsLocalFonts: boolean
    loadingFonts: boolean
  }
  shadows: {
    target: ShadowTarget
    text: ShadowConfig
    icon: ShadowConfig
  }
  exportConfig: {
    format: ExportFormat
    scales: number[]
    filename: string
    transparentBg: boolean
  }
  preset: string
}

export interface CoverPreset {
  id: string
  label: string
  description: string
  background: string
  backgroundOpacity: number
  textColor: string
  originalColor: boolean
}

export const COVER_PRESETS: CoverPreset[] = [
  {
    id: 'classic',
    label: '经典白',
    description: '白底黑字，干净利落',
    background: '#ffffff',
    backgroundOpacity: 1,
    textColor: '#111111',
    originalColor: false,
  },
  {
    id: 'midnight',
    label: '午夜黑',
    description: '深色背景，适合技术封面',
    background: '#070b05',
    backgroundOpacity: 1,
    textColor: '#f4f4f5',
    originalColor: false,
  },
  {
    id: 'emerald',
    label: '翡翠绿',
    description: '清爽的绿色基调',
    background: '#ecfdf5',
    backgroundOpacity: 1,
    textColor: '#064e3b',
    originalColor: false,
  },
  {
    id: 'sunset',
    label: '暖阳',
    description: '温暖的米色背景',
    background: '#fff7ed',
    backgroundOpacity: 1,
    textColor: '#7c2d12',
    originalColor: false,
  },
]

function defaultShadow(): ShadowConfig {
  return { x: 0, y: 0, blur: 0, color: '#000000', alpha: 0 }
}

function createDefaultState(): CoverState {
  return {
    ratios: [
      { label: '1:1', w: 1, h: 1, checked: false },
      { label: '4:3', w: 4, h: 3, checked: false },
      { label: '16:9', w: 16, h: 9, checked: true },
      { label: '21:9', w: 21, h: 9, checked: false },
    ],
    text: {
      left: 'ZhiJing’s',
      right: 'Blog',
      fontSize: 64,
      fontWeight: 400,
      gap: 20,
      color: '#111111',
      colorLink: true,
      linkScale: true,
    },
    background: {
      color: '#ffffff',
      colorOpacity: 1,
      image: null,
      imageName: '',
      x: 0,
      y: 0,
      scale: 1,
      blur: 0,
      opacity: 1,
    },
    icon: {
      show: true,
      name: 'lucide:sparkles',
      localUrl: null,
      localName: '',
      size: 64,
      radius: 0,
      color: '#111111',
      originalColor: false,
      searchQuery: '',
      bg: {
        enabled: false,
        color: '#000000',
        opacity: 0.2,
        blur: 0,
        padding: 10,
        radius: 20,
      },
    },
    font: {
      customName: '',
      customUrl: null,
      systemFonts: [],
      supportsLocalFonts: false,
      loadingFonts: false,
    },
    shadows: {
      target: 'both',
      text: defaultShadow(),
      icon: defaultShadow(),
    },
    exportConfig: {
      format: 'png',
      scales: [1],
      filename: 'cover',
      transparentBg: false,
    },
    preset: 'classic',
  }
}

interface LocalFontData {
  family: string
}

interface WindowWithLocalFonts extends Window {
  queryLocalFonts?: () => Promise<LocalFontData[]>
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function useCoverState() {
  const state = reactive<CoverState>(createDefaultState())

  const iconSvgRaw = ref('')
  const iconResults = ref<string[]>([])
  const iconSearching = ref(false)
  const iconError = ref('')

  const customFontFile = shallowRef<File | null>(null)

  let iconFetchController: AbortController | null = null
  let iconSearchTimer: ReturnType<typeof setTimeout> | undefined
  let iconSearchController: AbortController | null = null

  const activeRatios = computed(() => state.ratios.filter(ratio => ratio.checked))

  const visualRatios = computed(() => {
    if (activeRatios.value.length > 0) return activeRatios.value
    return state.ratios.filter(ratio => ratio.label === '16:9')
  })

  const canvasWidth = computed(() => {
    const maxRatio = visualRatios.value.reduce((max, ratio) => Math.max(max, ratio.w / ratio.h), 0)
    return Math.round(COVER_BASE_HEIGHT * maxRatio)
  })

  const canvasHeight = computed(() => COVER_BASE_HEIGHT)

  const iconSvg = computed(() => {
    if (!iconSvgRaw.value) return ''

    try {
      const doc = new DOMParser().parseFromString(iconSvgRaw.value, 'image/svg+xml')
      const svg = doc.documentElement

      svg.setAttribute('width', '100%')
      svg.setAttribute('height', '100%')
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')

      if (!state.icon.originalColor) {
        for (const element of Array.from(svg.querySelectorAll('[fill]'))) {
          const fill = element.getAttribute('fill')
          if (fill && fill !== 'none' && fill !== 'currentColor') element.setAttribute('fill', 'currentColor')
        }
        for (const element of Array.from(svg.querySelectorAll('[stroke]'))) {
          const stroke = element.getAttribute('stroke')
          if (stroke && stroke !== 'none' && stroke !== 'currentColor') element.setAttribute('stroke', 'currentColor')
        }
        svg.setAttribute('fill', 'currentColor')
      }

      return new XMLSerializer().serializeToString(svg)
    }
    catch {
      return iconSvgRaw.value
    }
  })

  function revokeIfBlob(url: string | null | undefined) {
    if (url?.startsWith('blob:')) URL.revokeObjectURL(url)
  }

  async function refreshIcon() {
    iconFetchController?.abort()
    iconFetchController = null
    iconError.value = ''

    if (state.icon.localUrl || !state.icon.name.includes(':')) {
      iconSvgRaw.value = ''
      return
    }

    const [prefix, name] = state.icon.name.split(':')

    if (!prefix || !name) return

    const controller = new AbortController()
    iconFetchController = controller

    try {
      const response = await fetch(`https://api.iconify.design/${prefix}/${name}.svg`, {
        signal: controller.signal,
      })

      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      iconSvgRaw.value = await response.text()
    }
    catch (cause) {
      if ((cause as Error)?.name === 'AbortError') return
      iconSvgRaw.value = ''
      iconError.value = '图标加载失败，请换一个图标或检查网络。'
    }
  }

  watch(() => [state.icon.name, state.icon.localUrl], refreshIcon, { immediate: true })

  async function runIconSearch(query: string) {
    iconSearchController?.abort()

    if (!query.trim()) {
      iconResults.value = []
      iconSearching.value = false
      return
    }

    const controller = new AbortController()
    iconSearchController = controller
    iconSearching.value = true

    try {
      const response = await fetch(
        `https://api.iconify.design/search?query=${encodeURIComponent(query)}&limit=32`,
        { signal: controller.signal },
      )

      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const payload = await response.json() as { icons?: string[] }
      iconResults.value = (payload.icons ?? []).filter(icon => icon.includes(':'))
    }
    catch (cause) {
      if ((cause as Error)?.name === 'AbortError') return
      iconResults.value = []
    }
    finally {
      if (iconSearchController === controller) iconSearching.value = false
    }
  }

  watch(() => state.icon.searchQuery, (query) => {
    clearTimeout(iconSearchTimer)
    iconSearchTimer = setTimeout(() => runIconSearch(query), 350)
  })

  function selectIcon(name: string) {
    state.icon.name = name
    state.icon.searchQuery = ''
    iconResults.value = []
    revokeIfBlob(state.icon.localUrl)
    state.icon.localUrl = null
    state.icon.localName = ''
  }

  function setLocalIcon(file: File | null | undefined) {
    if (!file || !file.type.startsWith('image/')) return

    revokeIfBlob(state.icon.localUrl)
    state.icon.localUrl = URL.createObjectURL(file)
    state.icon.localName = file.name
    state.icon.name = ''
    iconSvgRaw.value = ''
  }

  function clearLocalIcon() {
    revokeIfBlob(state.icon.localUrl)
    state.icon.localUrl = null
    state.icon.localName = ''

    if (!state.icon.name) state.icon.name = 'lucide:sparkles'
  }

  function setBackgroundFile(file: File | null | undefined) {
    if (!file || !file.type.startsWith('image/')) return

    revokeIfBlob(state.background.image)
    state.background.image = URL.createObjectURL(file)
    state.background.imageName = file.name
    state.background.x = 0
    state.background.y = 0
    state.background.scale = 1
    state.background.blur = 0
    state.background.opacity = 1
  }

  function clearBackground() {
    revokeIfBlob(state.background.image)
    state.background.image = null
    state.background.imageName = ''
    state.background.x = 0
    state.background.y = 0
    state.background.scale = 1
    state.background.blur = 0
    state.background.opacity = 1
  }

  async function setCustomFont(file: File | null | undefined) {
    if (!file) return

    revokeIfBlob(state.font.customUrl)

    const name = file.name.replace(/\.[^/.]+$/, '')
    const url = URL.createObjectURL(file)

    state.font.customName = name
    state.font.customUrl = url
    customFontFile.value = file

    try {
      const face = new FontFace(name, `url(${url})`)
      await face.load()
      document.fonts.add(face)
    }
    catch {
      // 字体加载失败时仍保留文件名，预览回退到系统字体。
    }
  }

  function clearCustomFont() {
    revokeIfBlob(state.font.customUrl)
    state.font.customName = ''
    state.font.customUrl = null
    customFontFile.value = null
  }

  async function loadSystemFonts() {
    const fontWindow = window as WindowWithLocalFonts

    if (!fontWindow.queryLocalFonts) {
      state.font.supportsLocalFonts = false
      return
    }

    state.font.loadingFonts = true

    try {
      const fonts = await fontWindow.queryLocalFonts()
      state.font.systemFonts = [...new Set(fonts.map(font => font.family))].sort((a, b) => a.localeCompare(b))
    }
    catch {
      state.font.systemFonts = []
    }
    finally {
      state.font.loadingFonts = false
    }
  }

  function selectSystemFont(name: string) {
    revokeIfBlob(state.font.customUrl)
    state.font.customUrl = null
    state.font.customName = name
    customFontFile.value = null
  }

  function getFontDataUrl(): Promise<string | null> {
    const file = customFontFile.value

    if (!file) return Promise.resolve(null)

    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null)
      reader.onerror = () => resolve(null)
      reader.readAsDataURL(file)
    })
  }

  function setTextColor(color: string) {
    state.text.color = color
    if (state.text.colorLink && state.icon.color !== color) state.icon.color = color
  }

  function setIconColor(color: string) {
    state.icon.color = color
    if (state.text.colorLink && state.text.color !== color) state.text.color = color
  }

  function setFontSize(value: number) {
    const next = clamp(Math.round(value), 20, 700)

    if (state.text.linkScale && state.text.fontSize > 0) {
      const ratio = next / state.text.fontSize
      if (ratio !== 1) state.icon.size = clamp(Math.round(state.icon.size * ratio), 20, 700)
    }

    state.text.fontSize = next
  }

  function setIconSize(value: number) {
    const next = clamp(Math.round(value), 20, 700)

    if (state.text.linkScale && state.icon.size > 0) {
      const ratio = next / state.icon.size
      if (ratio !== 1) state.text.fontSize = clamp(Math.round(state.text.fontSize * ratio), 20, 700)
    }

    state.icon.size = next
  }

  function toggleRatio(label: string) {
    const ratio = state.ratios.find(item => item.label === label)
    if (ratio) ratio.checked = !ratio.checked
  }

  function updateShadow(key: keyof ShadowConfig, value: string | number) {
    const targets = state.shadows.target === 'icon'
      ? [state.shadows.icon]
      : state.shadows.target === 'text'
        ? [state.shadows.text]
        : [state.shadows.text, state.shadows.icon]

    for (const target of targets) {
      if (key === 'color') target.color = String(value)
      else if (key === 'alpha') target.alpha = Number(value)
      else target[key] = Number(value)
    }
  }

  function applyPreset(id: string) {
    const preset = COVER_PRESETS.find(item => item.id === id)
    if (!preset) return

    state.preset = preset.id
    state.background.color = preset.background
    state.background.colorOpacity = preset.backgroundOpacity
    state.text.color = preset.textColor
    state.icon.color = preset.textColor
    state.icon.originalColor = preset.originalColor
    state.text.colorLink = true
    state.text.linkScale = true
  }

  function resetAll() {
    const defaults = createDefaultState()

    clearBackground()
    clearLocalIcon()
    clearCustomFont()

    Object.assign(state.text, defaults.text)
    Object.assign(state.background, defaults.background)
    Object.assign(state.icon, defaults.icon)
    Object.assign(state.font, defaults.font)
    Object.assign(state.shadows, {
      target: defaults.shadows.target,
      text: { ...defaults.shadows.text },
      icon: { ...defaults.shadows.icon },
    })
    Object.assign(state.exportConfig, defaults.exportConfig)
    state.ratios.splice(0, state.ratios.length, ...defaults.ratios.map(ratio => ({ ...ratio })))
    state.preset = defaults.preset
    iconResults.value = []
    state.icon.searchQuery = ''
  }

  onBeforeUnmount(() => {
    revokeIfBlob(state.background.image)
    revokeIfBlob(state.icon.localUrl)
    revokeIfBlob(state.font.customUrl)
    iconFetchController?.abort()
    iconSearchController?.abort()
    clearTimeout(iconSearchTimer)
  })

  return {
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
  }
}