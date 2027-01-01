import { site } from './shared/utils/site'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  devtools: { enabled: true },

  modules: [
    '@nuxt/ui',
    '@nuxt/content',
    '@nuxt/image',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxt/scripts',
    '@nuxtjs/seo',
    '@nuxt/eslint',
  ],

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      htmlAttrs: { lang: site.lang },
      titleTemplate: `%s · ${site.title}`,
      meta: [
        { name: 'author', content: site.author.name },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'alternate', type: 'application/rss+xml', title: `${site.title} RSS`, href: '/rss.xml' },
      ],
    },
  },

  content: {
    build: {
      markdown: {
        remarkPlugins: {
          'remark-math': {},
        },
        rehypePlugins: {
          'rehype-katex': {},
        },
        highlight: {
          theme: {
            default: 'github-light',
            dark: 'github-dark',
          },
        },
      },
    },
  },

  image: {
    // 所有图片在上传前即为 WebP / AVIF，避免运行时依赖 sharp / ipx。
    provider: 'none',
  },

  icon: {
    // 使用本地安装的 Iconify 集合，构建期打包，运行时零外部请求。
    serverBundle: 'local',
  },

  scripts: {
    debug: false,
  },

  site: site.seo,

  seo: {
    // 标签名可能含大写字母或点号（如 PowerShell、Node.js），canonical 保持与路由大小写一致
    canonicalLowercase: false,
  },

  sitemap: {
    autoLastmod: true,
    discoverImages: false,
    zeroRuntime: true,
  },

  // 中文动态 OG 渲染依赖可选字体，这里统一使用静态 OG 图；
  // 文章封面会通过页面级 og:image 覆盖默认图。
  ogImage: {
    enabled: false,
  },

  linkChecker: false,
  aiReady: false,
  skewProtection: false,

  eslint: {
    config: {
      stylistic: false,
    },
  },

  runtimeConfig: {
    umamiApiBase: 'https://u.881299.xyz/api',
    umamiApiToken: '',
    public: {
      umamiWebsiteId: '34197017-3b4b-4b79-9e0c-48f235e3d7ab',
      umamiScriptUrl: 'https://u.881299.xyz/info-client.js',
      walineServerUrl: 'https://i.881299.xyz',
    },
  },

  routeRules: {
    '/': { prerender: true },
    '/posts/**': { prerender: true },
    '/tags/**': { prerender: true },
    '/friends': { prerender: true },
    '/rss.xml': { prerender: true },
    '/sitemap.xml': { prerender: true },
    '/robots.txt': { prerender: true },
    '/cover': { ssr: false, robots: false },
    '/api/**': { prerender: false },
  },

  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/', '/posts', '/friends', '/rss.xml', '/sitemap.xml', '/robots.txt'],
      failOnError: true,
    },
    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
    },
  },

  experimental: {
    typedPages: true,
  },

  typescript: {
    strict: true,
  },
})