const CACHE_CONTROL = 'public, s-maxage=300, stale-while-revalidate=600'
// 累计统计起点（早于建站），语义为建站以来累计，避免滚动窗口导致数字回落
const STATS_START_AT = Date.UTC(2025, 0, 1)

function extractMetric(payload: unknown, key: 'pageviews' | 'visitors'): number | null {
  if (!payload || typeof payload !== 'object') return null

  const record = payload as Record<string, unknown>
  const metric = record[key]

  if (typeof metric === 'number' && Number.isFinite(metric)) return Math.max(0, Math.round(metric))

  if (metric && typeof metric === 'object') {
    const value = (metric as Record<string, unknown>).value
    if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, Math.round(value))
  }

  return null
}

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', CACHE_CONTROL)
  setHeader(event, 'Content-Type', 'application/json; charset=utf-8')

  const config = useRuntimeConfig(event)
  const base = String(config.umamiApiBase ?? '').replace(/\/+$/, '')
  const token = String(config.umamiApiToken ?? '')
  const websiteId = String(config.public.umamiWebsiteId ?? '')

  if (!base || !token || !websiteId) {
    return { pv: null, uv: null }
  }

  try {
    const url = new URL(`${base}/websites/${encodeURIComponent(websiteId)}/stats`)
    url.searchParams.set('startAt', String(STATS_START_AT))
    url.searchParams.set('endAt', String(Date.now()))

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'x-umami-api-key': token,
        'Accept': 'application/json',
      },
      signal: AbortSignal.timeout(5000),
    })

    if (!response.ok) return { pv: null, uv: null }

    const payload = await response.json()
    return {
      pv: extractMetric(payload, 'pageviews'),
      uv: extractMetric(payload, 'visitors'),
    }
  }
  catch {
    // 上游不可用时返回 null，前端据此隐藏整行，避免展示假 0。
    return { pv: null, uv: null }
  }
})