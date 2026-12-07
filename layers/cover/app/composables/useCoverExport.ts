import type { CoverState } from './useCoverState'

interface CoverExportOptions {
  state: CoverState
  getSvg: () => SVGSVGElement | undefined
  getCanvasWidth: () => number
  getCanvasHeight: () => number
  getFontDataUrl: () => Promise<string | null>
}

export interface ExportStatus {
  type: 'success' | 'error'
  message: string
}

function blobToDataUrl(url: string): Promise<string> {
  return fetch(url)
    .then(response => response.blob())
    .then(blob => new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(blob)
    }))
}

function downloadUrl(url: string, filename: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
}

function sanitizeFilename(value: string): string {
  return value.trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '-') || 'cover'
}

function rasterizeSvg(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()

    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('SVG 转图片失败'))
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  })
}

function wait(milliseconds: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, milliseconds))
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob)
        else reject(new Error('PNG 生成失败'))
      }, 'image/png')
    }
    catch {
      reject(new Error('浏览器安全限制导致 PNG 导出失败，请尝试导出 SVG 或更换浏览器。'))
    }
  })
}

export function useCoverExport(options: CoverExportOptions) {
  const { state } = options

  const isExporting = ref(false)
  const exportStatus = ref<ExportStatus | null>(null)

  const activeRatios = computed(() => state.ratios.filter(ratio => ratio.checked))
  const canExport = computed(() => activeRatios.value.length > 0 && !isExporting.value)

  async function exportCovers() {
    if (isExporting.value) return

    const source = options.getSvg()

    if (!source) {
      exportStatus.value = { type: 'error', message: '预览画布尚未初始化，请刷新页面后重试。' }
      return
    }

    const ratios = activeRatios.value
    if (ratios.length === 0) {
      exportStatus.value = { type: 'error', message: '请至少选择一个画板比例。' }
      return
    }

    isExporting.value = true
    exportStatus.value = null

    const hiddenElements: { element: Element; display: string }[] = []

    try {
      await document.fonts.ready

      for (const element of Array.from(source.querySelectorAll('.cover-guide, .cover-border'))) {
        hiddenElements.push({ element, display: (element as HTMLElement).style.display })
        ;(element as HTMLElement).style.display = 'none'
      }

      const canvasWidth = options.getCanvasWidth()
      const canvasHeight = options.getCanvasHeight()

      const clone = source.cloneNode(true) as SVGSVGElement
      clone.removeAttribute('class')
      clone.removeAttribute('style')
      clone.setAttribute('width', String(canvasWidth))
      clone.setAttribute('height', String(canvasHeight))

      if (state.exportConfig.transparentBg) {
        for (const rect of Array.from(clone.querySelectorAll('.cover-bg-fill'))) rect.remove()
      }

      const fontData = await options.getFontDataUrl()
      if (fontData && state.font.customName) {
        const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
        style.textContent = `@font-face { font-family: '${state.font.customName.replace(/'/g, '')}'; src: url(${fontData}); }`
        clone.insertBefore(style, clone.firstChild)
      }

      const backgroundImage = clone.querySelector<SVGImageElement>('image.cover-bg-image')
      if (backgroundImage && state.background.image?.startsWith('blob:')) {
        const dataUrl = await blobToDataUrl(state.background.image)
        backgroundImage.setAttribute('href', dataUrl)
        backgroundImage.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', dataUrl)
      }

      for (const image of Array.from(clone.querySelectorAll<HTMLImageElement>('img.cover-icon-img'))) {
        const src = image.getAttribute('src')
        if (src?.startsWith('blob:')) image.setAttribute('src', await blobToDataUrl(src))
      }

      const baseName = sanitizeFilename(state.exportConfig.filename)
      let exported = 0

      for (const ratio of ratios) {
        const ratioWidth = Math.round(canvasHeight * (ratio.w / ratio.h))
        const xOffset = (canvasWidth - ratioWidth) / 2

        const ratioClone = clone.cloneNode(true) as SVGSVGElement
        ratioClone.setAttribute('width', String(ratioWidth))
        ratioClone.setAttribute('height', String(canvasHeight))
        ratioClone.setAttribute('viewBox', `${xOffset} 0 ${ratioWidth} ${canvasHeight}`)

        const svgText = new XMLSerializer().serializeToString(ratioClone)
        const suffix = ratios.length > 1 ? `-${ratio.label.replace(':', '-')}` : ''
        const filename = `${baseName}${suffix}`

        if (state.exportConfig.format === 'svg') {
          const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' })
          const url = URL.createObjectURL(blob)
          downloadUrl(url, `${filename}.svg`)
          setTimeout(() => URL.revokeObjectURL(url), 1000)
          exported += 1
          await wait(150)
          continue
        }

        const image = await rasterizeSvg(svgText)
        const scales = state.exportConfig.scales.length > 0 ? state.exportConfig.scales : [1]

        for (const scale of scales) {
          const canvas = document.createElement('canvas')
          canvas.width = Math.round(ratioWidth * scale)
          canvas.height = Math.round(canvasHeight * scale)

          const context = canvas.getContext('2d')
          if (!context) continue

          context.imageSmoothingEnabled = true
          context.imageSmoothingQuality = 'high'
          context.drawImage(image, 0, 0, canvas.width, canvas.height)

          const blob = await canvasToBlob(canvas)
          const url = URL.createObjectURL(blob)
          const scaleSuffix = scales.length > 1 ? `@${scale}x` : ''
          downloadUrl(url, `${filename}${scaleSuffix}.png`)
          setTimeout(() => URL.revokeObjectURL(url), 1000)
          exported += 1
          await wait(150)
        }
      }

      exportStatus.value = { type: 'success', message: `导出完成，共 ${exported} 个文件。` }
    }
    catch (cause) {
      exportStatus.value = {
        type: 'error',
        message: cause instanceof Error ? `导出失败：${cause.message}` : '导出失败，请重试。',
      }
    }
    finally {
      for (const { element, display } of hiddenElements) (element as HTMLElement).style.display = display
      isExporting.value = false
    }
  }

  return {
    isExporting,
    exportStatus,
    activeRatios,
    canExport,
    exportCovers,
  }
}