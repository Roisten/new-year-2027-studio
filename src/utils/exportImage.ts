export interface ExportPngOptions {
  width?: number
  height?: number
  backgroundColor?: string
}

export interface ExportPngResult {
  dataUrl: string
  width: number
  height: number
}

const SMIL_TAGS = 'animate, animateTransform, animateMotion, set'

export async function exportCardSvgToPng(
  svgEl: SVGSVGElement,
  options: ExportPngOptions = {},
): Promise<ExportPngResult> {
  const width = options.width ?? 1080
  const height = options.height ?? 1440

  const clone = svgEl.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink')
  clone.setAttribute('width', String(width))
  clone.setAttribute('height', String(height))
  if (!clone.getAttribute('viewBox')) {
    clone.setAttribute('viewBox', '0 0 360 480')
  }

  // Strip interactive-only overlay nodes or elements excluded from export
  clone.querySelectorAll('[data-export-remove="true"]').forEach((node) => node.remove())

  // Remove SMIL animation elements so static export never freezes at an empty t=0 frame
  clone.querySelectorAll(SMIL_TAGS).forEach((node) => node.remove())

  // Freeze CSS animations and transitions cleanly in the serialized SVG
  const freezeStyle = document.createElementNS('http://www.w3.org/2000/svg', 'style')
  freezeStyle.textContent = '*{animation:none!important;transition:none!important;}'
  clone.insertBefore(freezeStyle, clone.firstChild)

  // Apply explicit static snapshot state attributes
  clone.querySelectorAll('[data-export-display]').forEach((node) => {
    const val = node.getAttribute('data-export-display')
    if (val !== null) node.setAttribute('display', val)
  })
  clone.querySelectorAll('[data-export-opacity]').forEach((node) => {
    const val = node.getAttribute('data-export-opacity')
    if (val !== null) {
      node.setAttribute('opacity', val)
      ;(node as SVGElement).style.opacity = val
    }
  })
  clone.querySelectorAll('[data-export-transform]').forEach((node) => {
    const val = node.getAttribute('data-export-transform')
    if (val !== null) {
      node.setAttribute('transform', val)
      ;(node as SVGElement).style.transform = ''
    }
  })
  clone.querySelectorAll('[data-export-style-clear="true"]').forEach((node) => {
    node.removeAttribute('style')
  })

  const serializer = new XMLSerializer()
  const svgString = serializer.serializeToString(clone)
  const dataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`

  const img = new Image()
  img.decoding = 'async'

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = () => reject(new Error('SVG 渲染失败，请稍后重试'))
    img.src = dataUri
  })

  if (typeof img.decode === 'function') {
    await img.decode().catch(() => {})
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('浏览器不支持 Canvas 2D 导出')
  }

  if (options.backgroundColor) {
    ctx.fillStyle = options.backgroundColor
    ctx.fillRect(0, 0, width, height)
  }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, width, height)

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width,
    height,
  }
}

export function isWeChatBrowser(): boolean {
  if (typeof navigator === 'undefined') return false
  return /MicroMessenger/i.test(navigator.userAgent)
}

export function triggerPngDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
