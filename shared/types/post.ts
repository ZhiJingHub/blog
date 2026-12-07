export interface PostListItem {
  path: string
  title: string
  description: string
  date: string
  image?: string
  pinned?: boolean
  tags?: string[]
  words?: number
  readingMinutes?: number
  images?: number
}