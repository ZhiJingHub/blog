import type { ViewCounts, ViewsResponse } from '~~/shared/types/views'

/**
 * 批量读取 Umami 阅读量（PV / UV，/api/views 边缘缓存代理）。
 */
export function usePageViews(paths: MaybeRefOrGetter<string[]>) {
  const counts = ref<Record<string, ViewCounts>>({})
  const loading = ref(true)

  async function load() {
    const list = [...new Set(toValue(paths).filter(Boolean))]

    if (list.length === 0) {
      loading.value = false
      return
    }

    loading.value = true

    try {
      const query = list.map(path => `paths=${encodeURIComponent(path)}`).join('&')
      const result = await $fetch<ViewsResponse>(`/api/views?${query}`)
      counts.value = result.data ?? {}
    }
    catch {
      counts.value = {}
    }
    finally {
      loading.value = false
    }
  }

  onMounted(load)

  watch(() => toValue(paths).join('|'), load)

  return { counts, loading }
}