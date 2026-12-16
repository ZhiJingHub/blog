const CACHE_CONTROL = 'public, s-maxage=300, stale-while-revalidate=600'
const MAX_PATHS = 50
// 累计统计起点（早于建站），语义为建站以来累计，避免滚动窗口导致数字回落
const STATS_START_AT = Date.UTC(2025, 0, 1)

const ALLOWED_PREFIXES = ['/posts/', '/tags/', '/friends', '/cover', '/']

function normalizePath(input: string): string | null {
  if (typeof input !== 'string' || input.length === 0 || input.length > 500) return null

  let pathname: string

  try {
    pathname = new URL(input, 'https://placeholder.invalid').pathname
  }
  catch {
    return null
  }

  pathname = pathname.replace(/\/+$/, '') || '/'

  const allowed = pathname === '/'
    || ALLOWED_PREFIXES.some(prefix => prefix !== '/' && (pathname === prefix.replace(/\/$/, '') || pathname.startsWith(prefix)))

  return allowed ? pathname : null
}

function extractMetric(payload: unknown, key: 'pageviews' | 'visitors'): number {
  if (!payload || typeof payload !== 'object') return 0

  const record = payload as Record<string, unknown>
  const metric = record[key]

  if (typeof metric === 'number' && Number.isFinite(metric)) return Math.max(0, Math.round(metric))

  if (metric && typeof metric === 'object') {
    const value = (metric as Record<string, unknown>).value
    if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, Math.round(value))
  }

  return 0
}

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', CACHE_CONTROL)
  setHeader(event, 'Content-Type', 'application/json; charset=utf-8')

  const config = useRuntimeConfig(event)
  const base = String(config.umamiApiBase ?? '').replace(/\/+$/, '')
  const token = String(config.umamiApiToken ?? '')
  const websiteId = String(config.public.umamiWebsiteId ?? '')

  const rawQuery = getQuery(event)
  const rawPaths = Array.isArray(rawQuery.paths)
    ? rawQuery.paths
    : rawQuery.paths
      ? [rawQuery.paths]
      : rawQuery.path
        ? [rawQuery.path]
        : []

  const paths = [...new Set(
    rawPaths
      .map(value => normalizePath(String(value)))
      .filter((value): value is string => value !== null),
  )].slice(0, MAX_PATHS)

  const data: Record<string, { pv: number, uv: number }> = Object.fromEntries(
    paths.map(path => [path, { pv: 0, uv: 0 }]),
  )

  if (paths.length === 0) {
    return { data }
  }

  if (!base || !token || !websiteId) {
    return { data }
  }

  const endAt = Date.now()
  const startAt = STATS_START_AT
  const endpoint = `${base}/websites/${encodeURIComponent(websiteId)}/stats`

  await Promise.all(paths.map(async (path) => {
    try {
      const url = new URL(endpoint)
      url.searchParams.set('startAt', String(startAt))
      url.searchParams.set('endAt', String(endAt))
      url.searchParams.set('path', path)

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-umami-api-key': token,
          'Accept': 'application/json',
        },
        signal: AbortSignal.timeout(5000),
      })

      if (!response.ok) return

      const payload = await response.json()
      data[path] = {
        pv: extractMetric(payload, 'pageviews'),
        uv: extractMetric(payload, 'visitors'),
      }
    }
    catch {
      // 上游不可用时保持 0，避免阻塞页面渲染。
    }
  }))

  return { data }
})