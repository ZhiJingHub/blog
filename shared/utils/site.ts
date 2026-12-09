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

/**
 * 站点静态元数据。前后端共用（RSS / Sitemap / SEO / 页面导航）。
 */
export const site = {
  name: 'ZhiJing’s Blog',
  title: 'ZhiJing’s Blog',
  subtitle: 'A personal blog',
  url: 'https://iwexe.de',
  description: '这里没有固定内容与题材，随心记录生活日常、所思所想、各类见闻杂谈，分享平淡日子里的点滴思绪',
  keywords: ['blog', 'tech', '技术博客'],
  lang: 'zh-CN',
  locale: 'zh_CN',
  author: {
    name: '致靖',
    url: 'https://iwexe.de',
  },
  avatar: '/avatar.webp',
  ogImage: '/og-image.webp',
  repository: 'https://github.com/ZhiJingHub/blog',
  bio: 'Go with the flow.',
  links: [
    {
      name: 'GitHub',
      icon: 'simple-icons:github',
      url: 'https://github.com/ZhiJingHub',
      color: '#6e5494',
    },
    {
      name: 'Telegram',
      icon: 'simple-icons:telegram',
      url: 'https://t.me/ZhiJing_PM_Bot',
      color: '#0088cc',
    },
    {
      name: '邮箱',
      icon: 'mdi:email-outline',
      url: 'mailto:i@mail.iwexe.de',
      color: '#ea4335',
    },
  ] satisfies SiteLink[],
  nav: [
    { label: '博客', icon: 'mdi:post-outline', to: '/posts' },
    { label: '封面制作', icon: 'mdi:image-edit', to: '/cover' },
    { label: '友链', icon: 'mdi:link-variant', to: '/friends' },
    {
      label: '统计',
      icon: 'mdi:chart-line',
      to: 'https://iwexe.dpdns.org/share/6Cne5AbPJTsf4ZBy',
      external: true,
    },
  ] satisfies SiteNavLink[],
  seo: {
    url: 'https://iwexe.de',
    name: 'ZhiJing’s Blog',
    description: '这里没有固定内容与题材，随心记录生活日常、所思所想、各类见闻杂谈，分享平淡日子里的点滴思绪',
    defaultLocale: 'zh-CN',
    indexable: true,
  },
}

export type Site = typeof site