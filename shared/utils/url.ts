/**
 * 为站内页面路径或绝对地址补上尾斜杠（保留查询串与 hash），与站点最终 URL 形式保持一致。
 */
export function withPageTrailingSlash(value: string): string {
  if (!value) return value

  const match = value.match(/^([^?#]*)([?#].*)?$/)
  if (!match) return value

  const base = match[1] ?? ''
  const suffix = match[2] ?? ''

  const absolute = base.match(/^(https?:\/\/[^/]+)(\/.*)?$/i)
  if (absolute) {
    const origin = absolute[1] ?? ''
    const pathname = absolute[2] ?? '/'
    if (pathname === '/') return `${origin}/${suffix}`
    return `${origin}${pathname.endsWith('/') ? pathname : `${pathname}/`}${suffix}`
  }

  if (!base.startsWith('/')) return value
  if (base === '/') return `/${suffix}`

  return `${base.endsWith('/') ? base : `${base}/`}${suffix}`
}
