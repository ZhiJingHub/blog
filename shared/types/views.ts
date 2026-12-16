export interface ViewCounts {
  pv: number
  uv: number
}

export interface ViewsResponse {
  data: Record<string, ViewCounts>
}

export interface SiteStatsResponse {
  pv: number | null
  uv: number | null
}