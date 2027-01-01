import { queryCollection } from '@nuxt/content/server'
import { site } from '~~/shared/utils/site'

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function absoluteUrl(value: string): string {
  if (/^https?:\/\//i.test(value)) return value
  return `${site.url}${value.startsWith('/') ? '' : '/'}${value}`
}

function pageUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${site.url}${normalized.endsWith('/') ? normalized : `${normalized}/`}`
}

function toRfc822(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? new Date().toUTCString() : date.toUTCString()
}

export default defineEventHandler(async (event) => {
  const posts = await queryCollection(event, 'posts')
    .where('draft', '=', false)
    .order('date', 'DESC')
    .all()

  const items = posts.map((post) => {
    const link = pageUrl(post.path)

    return [
      '    <item>',
      `      <title>${escapeXml(post.title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <description>${escapeXml(post.description)}</description>`,
      `      <pubDate>${toRfc822(post.date)}</pubDate>`,
      post.updated ? `      <lastBuildDate>${toRfc822(post.updated)}</lastBuildDate>` : '',
      post.image ? `      <enclosure url="${escapeXml(absoluteUrl(post.image))}" type="image/*" />` : '',
      ...(post.tags ?? []).map(tag => `      <category>${escapeXml(tag)}</category>`),
      '    </item>',
    ].filter(Boolean).join('\n')
  }).join('\n')

  const latest = posts[0]?.updated || posts[0]?.date

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(site.title)}</title>`,
    `    <link>${escapeXml(pageUrl('/'))}</link>`,
    `    <description>${escapeXml(site.description)}</description>`,
    `    <language>${escapeXml(site.lang)}</language>`,
    `    <lastBuildDate>${toRfc822(latest || new Date())}</lastBuildDate>`,
    '    <generator>Nuxt Content</generator>',
    `    <atom:link href="${escapeXml(`${site.url}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    items,
    '  </channel>',
    '</rss>',
  ].join('\n')

  setHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')

  return xml
})