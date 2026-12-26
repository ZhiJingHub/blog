#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { parse as parseYaml } from 'yaml'

const ROOT = process.cwd()
const POSTS_DIR = path.join(ROOT, 'content', 'posts')
const PUBLIC_DIR = path.join(ROOT, 'public')

const ALLOWED_FRONTMATTER_KEYS = new Set([
  'title',
  'date',
  'description',
  'image',
  'pinned',
  'draft',
  'updated',
  'tags',
  'author',
])

// 与 Nuxt UI Prose / 站点 MDC 组件保持一致
const KNOWN_MDC_COMPONENTS = new Set([
  'accordion',
  'accordion-item',
  'badge',
  'callout',
  'card',
  'card-group',
  'caution',
  'code-collapse',
  'code-group',
  'code-preview',
  'code-tree',
  'collapsible',
  'field-group',
  'icon',
  'note',
  'prompt',
  'steps',
  'tabs',
  'tabs-item',
  'tip',
  'warning',
])

const errors = []
const warnings = []

function rel(file) {
  return path.relative(ROOT, file).split(path.sep).join('/')
}

function addError(file, message, line) {
  errors.push({ file: rel(file), line, message })
}

function addWarning(file, message, line) {
  warnings.push({ file: rel(file), line, message })
}

function collectMarkdown(dir) {
  if (!fs.existsSync(dir)) return []

  const files = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...collectMarkdown(full))
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(full)
  }
  return files.sort()
}

function frontmatterSplit(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!match) return null
  return {
    raw: match[1],
    body: content.slice(match[0].length),
    bodyStart: match[0].length,
  }
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day
}

function routeFromFile(file) {
  const relative = path.relative(POSTS_DIR, file).split(path.sep).join('/')
  if (relative.endsWith('/index.md')) return relative.slice(0, -'/index.md'.length)
  return relative.replace(/\.md$/, '')
}

function checkPost(file) {
  const content = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')
  const split = frontmatterSplit(content)

  if (!split) {
    addError(file, '缺少 YAML frontmatter（文件需以 --- 开头并以 --- 结束）', 1)
    return
  }

  let data
  try {
    data = parseYaml(split.raw) ?? {}
  }
  catch (error) {
    addError(file, `frontmatter YAML 解析失败：${error.message}`)
    return
  }

  if (typeof data !== 'object' || Array.isArray(data)) {
    addError(file, 'frontmatter 必须是键值对象')
    return
  }

  for (const key of Object.keys(data)) {
    if (!ALLOWED_FRONTMATTER_KEYS.has(key)) {
      addWarning(file, `未知的 frontmatter 字段：${key}`)
    }
  }

  for (const field of ['title', 'date', 'description']) {
    if (typeof data[field] !== 'string' || data[field].trim() === '') {
      addError(file, `必填字段 ${field} 缺失或为空`)
    }
  }

  if (typeof data.date === 'string' && !isValidDate(data.date)) {
    addError(file, `date 必须是有效的 YYYY-MM-DD 日期，当前值：${data.date}`)
  }

  if (data.updated !== undefined) {
    if (typeof data.updated !== 'string' || !isValidDate(data.updated)) {
      addError(file, `updated 必须是有效的 YYYY-MM-DD 日期，当前值：${String(data.updated)}`)
    }
  }

  for (const field of ['pinned', 'draft']) {
    if (data[field] !== undefined && typeof data[field] !== 'boolean') {
      addError(file, `${field} 必须是布尔值 true / false`)
    }
  }

  if (data.tags !== undefined) {
    if (!Array.isArray(data.tags) || data.tags.some(tag => typeof tag !== 'string' || tag.trim() === '')) {
      addError(file, 'tags 必须是字符串数组')
    }
    else if (new Set(data.tags).size !== data.tags.length) {
      addWarning(file, 'tags 中存在重复标签')
    }
  }

  if (data.author !== undefined && typeof data.author !== 'string') {
    addError(file, 'author 必须是字符串')
  }

  if (data.image !== undefined) {
    if (typeof data.image !== 'string' || data.image.trim() === '') {
      addError(file, 'image 必须是非空路径字符串')
    }
    else if (/^https?:\/\//i.test(data.image)) {
      // 外链封面不做本地文件校验
    }
    else if (!data.image.startsWith('/')) {
      addWarning(file, `image 建议使用以 / 开头的站内路径，当前值：${data.image}`)
    }
    else if (!fs.existsSync(path.join(PUBLIC_DIR, data.image))) {
      addError(file, `封面图不存在：public${data.image}`)
    }
  }

  if (path.basename(file) !== 'index.md') {
    addWarning(file, '文章建议按 content/posts/<slug>/index.md 组织')
  }

  const route = routeFromFile(file)
  const lines = split.body.split(/\r?\n/)
  const bodyStartLine = content.slice(0, split.bodyStart).split(/\r?\n/).length
  let inFence = false

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    const lineNumber = bodyStartLine + i

    if (/^\s*```/.test(line)) {
      inFence = !inFence
      continue
    }

    if (inFence) continue

    const heading = line.match(/^#\s+/)
    if (heading) {
      addWarning(file, '正文使用了 H1 标题，文章标题应写在 frontmatter 的 title 中', lineNumber)
    }

    const mdc = line.match(/^::([a-zA-Z][\w-]*)\b/)
    if (mdc && !KNOWN_MDC_COMPONENTS.has(mdc[1])) {
      addWarning(file, `未知的 MDC 组件：::${mdc[1]}`, lineNumber)
    }

    for (const match of line.matchAll(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g)) {
      const alt = match[1].trim()
      const src = match[2].trim()

      if (!alt) {
        addWarning(file, `图片缺少替代文字（alt）：${src}`, lineNumber)
      }

      if (/^(?:https?:)?\/\//i.test(src) || src.startsWith('data:')) continue

      const target = src.startsWith('/')
        ? path.join(PUBLIC_DIR, src)
        : path.join(PUBLIC_DIR, 'posts', route, src.replace(/^\.?\//, ''))

      if (!fs.existsSync(target)) {
        addError(file, `图片文件不存在：${rel(target)}（引用自 ${src}）`, lineNumber)
      }
    }
  }

  if (inFence) {
    addError(file, '存在未闭合的代码块（缺少结束的 ```）')
  }
}

const files = collectMarkdown(POSTS_DIR)

if (files.length === 0) {
  console.log('未发现文章文件（content/posts/**/*.md）')
}

for (const file of files) {
  checkPost(file)
}

for (const warning of warnings) {
  const location = warning.line ? `${warning.file}:${warning.line}` : warning.file
  console.warn(`WARN  ${location}  ${warning.message}`)
}

for (const error of errors) {
  const location = error.line ? `${error.file}:${error.line}` : error.file
  console.error(`ERROR ${location}  ${error.message}`)
  if (process.env.GITHUB_ACTIONS === 'true') {
    console.log(`::error file=${error.file}${error.line ? `,line=${error.line}` : ''}::${error.message}`)
  }
}

if (process.env.GITHUB_ACTIONS === 'true' && process.env.GITHUB_STEP_SUMMARY) {
  const lines = [
    '## 文章格式检查',
    '',
    `- 检查文件：${files.length} 篇`,
    `- 错误：${errors.length} 个`,
    `- 警告：${warnings.length} 个`,
  ]

  if (errors.length > 0) {
    lines.push('', '### 错误', '', '| 位置 | 问题 |', '| --- | --- |')
    for (const error of errors) {
      const location = error.line ? `${error.file}:${error.line}` : error.file
      lines.push(`| \`${location}\` | ${error.message.replaceAll('|', '\\|')} |`)
    }
  }

  if (warnings.length > 0) {
    lines.push('', '### 警告', '', '| 位置 | 提示 |', '| --- | --- |')
    for (const warning of warnings) {
      const location = warning.line ? `${warning.file}:${warning.line}` : warning.file
      lines.push(`| \`${location}\` | ${warning.message.replaceAll('|', '\\|')} |`)
    }
  }

  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`)
}

console.log(`文章格式检查完成：${files.length} 篇，${errors.length} 个错误，${warnings.length} 个警告`)

if (errors.length > 0) {
  process.exit(1)
}
