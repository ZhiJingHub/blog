import type { SiteStatsResponse } from '~~/shared/types/views'

/**
 * 读取全站累计 PV / UV（/api/stats 边缘缓存代理）。
 */
export function useSiteStats() {
  const pv = ref<number | null>(null)
  const uv = ref<number | null>(null)

  async function load() {
    try {
      const result = await $fetch<SiteStatsResponse>('/api/stats')
      pv.value = typeof result.pv === 'number' ? result.pv : null
      uv.value = typeof result.uv === 'number' ? result.uv : null
    }
    catch {
      pv.value = null
      uv.value = null
    }
  }

  onMounted(load)

  return { pv, uv }
}