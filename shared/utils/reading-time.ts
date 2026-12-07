export interface ReadingStats {
  words: number
  minutes: number
  images: number
}

const WORDS_PER_MINUTE = 300

/**
 * 中英文混排字数统计：CJK / 假名 / 韩文按字计，拉丁语系按词计。
 */
export function countWords(text: string): number {
  const cjk = text.match(/[一-鿿㐀-䶿豈-﫿]/g)?.length ?? 0
  const kana = text.match(/[぀-ヿ]/g)?.length ?? 0
  const hangul = text.match(/[가-힯ᄀ-ᇿ]/g)?.length ?? 0
  const latin = text.match(/[a-zA-Z0-9À-ɏЀ-ӿ]+(?:['’-][a-zA-Z0-9À-ɏЀ-ӿ]+)*/g)?.length ?? 0

  return cjk + kana + hangul + latin
}

interface AstNode {
  type?: string
  tag?: string
  tagName?: string
  value?: string | unknown[]
  alt?: string
  children?: AstNode[]
}

function collect(node: unknown, chunks: string[], images: { count: number }): void {
  if (typeof node === 'string') {
    chunks.push(node)
    return
  }

  // Minimark：Nuxt Content v3 的紧凑节点格式 [tag, props, ...children]
  if (Array.isArray(node)) {
    const [tag, , ...children] = node

    if (tag === 'img' || tag === 'image') images.count += 1

    for (const child of children) collect(child, chunks, images)
    return
  }

  if (!node || typeof node !== 'object') return

  const current = node as AstNode

  if ((current.type === 'text' || current.type === 'code') && typeof current.value === 'string') {
    chunks.push(current.value)
  }
  else if (current.type === 'minimark' && Array.isArray(current.value)) {
    for (const child of current.value) collect(child, chunks, images)
  }

  if (current.tag === 'img' || current.tagName === 'img' || current.type === 'image') {
    images.count += 1
  }

  if (Array.isArray(current.children)) {
    for (const child of current.children) collect(child, chunks, images)
  }
}

/**
 * 从 @nuxt/content 的 body AST 计算字数、预计阅读时间与图片数量。
 */
export function calculateReadingStats(node: unknown): ReadingStats {
  const chunks: string[] = []
  const images = { count: 0 }
  collect(node, chunks, images)

  const words = countWords(chunks.join(' '))

  return {
    words,
    minutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
    images: images.count,
  }
}