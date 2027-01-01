import settings from '../../content/settings/site.json'

export interface SiteLink {
  name: string
  icon: string
  url: string
  color?: string
}

export interface SiteNavLink {
  label: string
  icon: string
  to: string
  external?: boolean
}

const siteUrl = 'https://iwexe.de'

/**
 * 站点元数据。可在 Sveltia CMS「站点设置」中编辑的资料来自 content/settings/site.json，
 * 域名、导航等代码级配置保留在此处。前后端共用（RSS / Sitemap / SEO / 页面导航）。
 */
export const site = {
  name: settings.name,
  title: settings.title,
  subtitle: settings.subtitle,
  url: siteUrl,
  description: settings.description,
  keywords: ['blog', 'tech', '技术博客'],
  lang: 'zh-CN',
  locale: 'zh_CN',
  author: {
    name: settings.authorName,
    url: siteUrl,
  },
  avatar: settings.avatar,
  ogImage: settings.ogImage,
  repository: 'https://github.com/ZhiJingHub/blog',
  bio: settings.bio,
  links: settings.links satisfies SiteLink[],
  nav: [
    { label: '博客', icon: 'mdi:post-outline', to: '/posts/' },
    { label: '封面制作', icon: 'mdi:image-edit', to: '/cover/' },
    { label: '友链', icon: 'mdi:link-variant', to: '/friends/' },
    {
      label: '统计',
      icon: 'mdi:chart-line',
      to: 'https://u.881299.xyz/share/6Cne5AbPJTsf4ZBy',
      external: true,
    },
  ] satisfies SiteNavLink[],
  seo: {
    url: siteUrl,
    name: settings.title,
    description: settings.description,
    defaultLocale: 'zh-CN',
    indexable: true,
    trailingSlash: true,
  },
}

export type Site = typeof site
