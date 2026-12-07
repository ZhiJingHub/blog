# CLAUDE.md

本项目是一个**全功能个人博客**。核心目标是：**前端页面全面从零设计**、**底层与视觉组件全面拥抱 Nuxt 官方生态**、**通过 Nuxt Layers 严格隔离扩展工具**，并遵循**多平台无关、面向 Nuxt 5 / Nitro v3 平滑演进**的现代规范，支持无缝部署至 **Cloudflare Workers、Vercel、Netlify 与腾讯云 EdgeOne Pages (EO)**。

## 1. 核心架构原则（最高优先级）

1. **官方模块优先，禁止重复造轮子**：凡是 Nuxt 官方模块能解决的能力（Markdown 解析、全文搜索、图片优化、字体、SEO、UI 组件、图标、暗黑模式、第三方脚本），**严禁**手写自定义 Vite/Remark/Rehype 插件、构建前脚本或本地基础 UI 组件库。

2. **前端页面全面从零设计，原生拥抱 Nuxt UI 设计系统**：

   * **页面与样式原创**：**严禁**照搬任何第三方模板的页面布局、DOM 结构、全局 CSS 或本地基础 UI 组件库；页面布局、样式与交互均需基于本项目需求独立设计。

   * **全面采用 `@nuxt/ui` v4 原生体系**：所有页面的布局框架、导航、页脚、文章列表、正文排版（Prose）、卡片网格、明暗主题与交互动效，一律从零设计并优先使用 `@nuxt/ui` v4 原生组件（如 `<UHeader>`、`<UFooter>`、`<UMain>`、`<UPage>`、`<UBlogPosts>`、`<UBlogPost>`、`<UContentToc>`、`<UContentSearch>` 等）与 Tailwind CSS v4 原子类实现，通过 `app/app.config.ts` 统一管理品牌主色与全局主题。

3. **严格的业务边界与 Layer 隔离**：

   * **主应用（`app/`）**：承载全功能博客（首页、文章列表/分页、标签/归档、文章详情/TOC/灯箱/KaTeX/Mermaid、站内全文搜索、友链、RSS/Sitemap、阅读量、错误页）。

   * **封面生成器（`layers/cover/`）**：作为独立 **Nuxt Layer** 实现，禁止与主博客产生业务耦合。

   * **不实现**：`ptg` 工具、`CookieConsent`（Umami 无 Cookie 无需弹窗）；友链数据初始为空。

4. **构建期静态化 + 按需懒加载 + 边缘无状态代理**：

   * 所有内容页面与 RSS（`/`、`/posts/**`、`/tags/**`、`/friends`、`/rss.xml`）必须在构建期静态预渲染（`prerender: true`），由各平台边缘 CDN 直接分发。

   * **禁止**在运行时动态查询 `@nuxt/content` SQLite（避免触发 D1 等数据库绑定要求），也**禁止**在运行时调用 `sharp`。

   * 封面生成器（`/cover`）设为纯客户端渲染（`ssr: false`）。

   * 重型渲染能力遵循**构建期渲染（KaTeX）**或**客户端动态懒加载（Mermaid）**，严禁拖慢主包首屏加载。

   * 仅 `/api/**` 运行在边缘/无服务器函数，且保持**完全无状态、平台无关**（不依赖 KV/D1 等单一云厂商绑定）。

5. **静态资源轻量化**：严禁在 `public/` 或 `assets/` 中放入超过 100KB 的 SVG（禁止内嵌 Base64 位图）。头像、OG 图及文章配图一律使用标准 WebP/AVIF 或交由 `@nuxt/image` 在构建期自动优化。

## 2. 技术栈与官方生态清单

* **运行环境**：Node.js **22.19+**（或 24 LTS）+ `pnpm`（严禁混用 npm / yarn）

* **框架**：Nuxt 4（`app/` 目录结构 + `layers/` 扩展层 + `shared/` 共享层）+ TypeScript（严格模式，启用多项目 `tsconfig` 分离检查）

* **内容引擎**：`@nuxt/content` (v3) —— 管理文章（Markdown + MDC + 构建期 KaTeX）与友链数据集合（JSON），内置全文搜索索引

* **UI、图标与字体**：`@nuxt/ui` (v4，基于 Tailwind CSS v4，内置 `@nuxt/fonts`、`useColorMode()`、全套页面/博客/内容组件) + `@nuxt/icon`

* **图片优化**：`@nuxt/image`（配合静态预渲染在构建期输出 AVIF/WebP）

* **SEO 与元数据**：`@nuxtjs/seo`（统一接管 Sitemap、Robots.txt、Schema.org、动态 OG 图）

* **统计与阅读量**：Umami + `@nuxt/scripts`（前端无阻塞上报）+ Nitro 边缘缓存代理（服务端代理查询并附带标准 HTTP 缓存头）

* **图表扩展**：`mermaid`（仅在包含流程图的代码块中通过客户端动态 `import()` 按需加载）

* **代码规范**：`@nuxt/eslint`

* **部署目标**：多平台支持（Cloudflare Workers / Vercel / Netlify / 腾讯云 EdgeOne Pages）

## 3. 面向 Nuxt 5 / Nitro v3 的未来兼容规范（强制执行）

为确保未来升级 Nuxt 5 时接近零改造成本，所有代码必须遵守以下约定：

1. **纯 Composition API**：所有 Vue 组件必须使用 `<script setup lang="ts">`，**严禁**使用 Options API（Nuxt 5 默认将其从客户端产物中移除）。

2. **严守目录与上下文边界**：严格区分 `app/`（应用代码）、`server/`（服务端接口）与 `shared/`（前后端共享纯 TS 类型与工具函数），不跨界混用导入。

3. **路由与页面规范**：路由路径严格区分大小写，开启并遵循 Typed Pages 规范；不依赖已废弃的 `baseUrl` 路径别名。

4. **服务端贴近 Web 标准与平台无关（预备 H3 v2 / Nitro v3）**：

   * `server/` 目录保持极简，优先使用标准 Web API（`fetch`、`URL`、`Headers`、`Response`）。

   * **严禁**在 `server/` 中读取单一平台的私有上下文（如 `event.context.cloudflare`），环境变量统一通过 `useRuntimeConfig(event)` 获取。

   * **严禁**在 `server/` 中调用 Nitro 的 `useAppConfig()`（Nuxt 5 / Nitro v3 已移除）。

   * 不直接引入 `nitropack` 内部私有路径，确保未来切换至 `nitro` 包与 H3 v2（如 `defineHandler`、`HTTPError`）时仅需极少量导入调整。

5. **原生 TypeScript 配置语法**：`nuxt.config.ts` 等根目录配置文件只写标准 TS 语法，以兼容 Node 原生类型擦除（Type Stripping）。

## 4. 目录结构规范

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   └── friend-link.yml      # 全新编写的友链申请 Issue 表单
│   └── workflows/
│       ├── friend-link.yml      # 全新编写的友链自动校验与提 PR 工作流
│       └── check-dead-links.yml # 全新编写的定时友链死链巡检工作流
├── app/                         # 主博客核心（前端全面从零设计，严禁混入 cover 业务逻辑）
│   ├── assets/css/
│   │   └── main.css             # Tailwind v4 与 @nuxt/ui 入口（无冗余手写 CSS）
│   ├── components/
│   │   ├── content/             # MDC 覆写组件
│   │   │   ├── ProseImg.vue     # 基于 @nuxt/image + <UModal> 的文章图片灯箱
│   │   │   └── ProsePre.vue     # 代码块覆写（检测 mermaid 语言时客户端懒加载渲染）
│   │   ├── AppHeader.vue        # 基于 <UHeader> 的顶部导航（含主题切换与 Cmd+K 搜索按钮）
│   │   ├── AppFooter.vue        # 基于 <UFooter> 的页脚
│   │   ├── PageViews.vue        # Umami 阅读量展示组件
│   │   └── BackToTop.vue        # 回到顶部按钮
│   ├── layouts/
│   │   └── default.vue          # 基于 <UMain> 的默认布局，挂载全局 <UContentSearch>
│   ├── pages/
│   │   ├── index.vue            # 全新设计的首页（个人简介、精选/最新文章、快捷入口）
│   │   ├── posts/
│   │   │   ├── index.vue        # 文章列表、标签筛选与分页
│   │   │   └── [slug].vue       # 文章详情（含 <UContentToc>、字数/阅读时长、按需 KaTeX CSS）
│   │   ├── tags/
│   │   │   └── [tag].vue        # 标签聚合页（复用文章列表组件）
│   │   └── friends.vue          # 友链展示页（卡片网格、空状态引导与申请入口）
│   ├── error.vue                # 全局错误页（使用 @nuxt/ui <UError>）
│   └── app.config.ts            # 站点基础信息与 @nuxt/ui v4 原生主题色配置
├── layers/
│   └── cover/                   # 封面生成器独立 Layer（自动注册，完全解耦）
│       ├── nuxt.config.ts       # Layer 局部配置
│       └── app/
│           ├── pages/
│           │   └── cover.vue    # /cover 路由入口（全新设计的画布 + 参数面板界面）
│           ├── components/      # 预览画布 + 设置面板（全面使用 @nuxt/ui v4 组件）
│           └── composables/     # 仅保留 3 个内聚模块：useCoverState / useCoverInteraction / useCoverExport
├── shared/
│   ├── types/                   # 前后端共享纯 TS 类型（如阅读量响应结构）
│   └── utils/
│       └── reading-time.ts      # 纯函数计算文章字数与预计阅读时间
├── content/
│   ├── posts/                   # Markdown 文章（保留原文章目录与 Frontmatter 结构）
│   └── friends/                 # 友链 JSON 目录（初始清空，由新工作流按单文件生成）
├── server/
│   ├── api/
│   │   └── views.get.ts         # Umami Metrics 代理接口（带标准 HTTP 边缘缓存头）
│   └── routes/
│       └── rss.xml.ts           # RSS 订阅源生成（强制构建期预渲染）
├── public/                      # 极简静态文件（favicon.ico / 压缩后的轻量头像）
├── content.config.ts            # @nuxt/content v3 集合 Schema 定义（Zod 严格校验）
├── nuxt.config.ts               # Nuxt 核心配置（不写死 nitro.preset，支持多平台自动检测）
└── wrangler.jsonc               # Cloudflare Workers 可选配置（不手写 main 与 assets）
```

## 5. 全功能模块实现规范

### 5.1 Markdown 增强与交互

* **数学公式（KaTeX）**：在 `nuxt.config.ts` 的 `content.build.markdown` 中启用 `remark-math` 与 `rehype-katex`，构建期输出静态 HTML；仅在文章详情页引入 KaTeX 样式表，客户端零 JS 负担。

* **流程图（Mermaid）**：在 `app/components/content/ProsePre.vue` 中识别 `language === 'mermaid'`，通过 `<ClientOnly>` 与动态 `await import('mermaid')` 懒加载渲染，并响应 `useColorMode()` 明暗主题切换。

* **图片灯箱（ImageViewer）**：在 `app/components/content/ProseImg.vue` 中使用 `<NuxtImg>` 渲染图片，点击时通过 `@nuxt/ui` v4 的 `<UModal>` 弹出大图预览，零第三方灯箱库。

* **阅读时间与字数**：使用 `shared/utils/reading-time.ts` 纯函数计算，不引入 Remark AST 插件。

* **全站搜索（`Cmd + K`）**：使用 `@nuxt/content` v3 的 `queryCollectionSearchSections('posts')` 搭配 `@nuxt/ui` v4 的 `<UContentSearch>` 实现全局快捷键检索。

* **文章目录（TOC）**：直接使用 `@nuxt/ui` v4 的 `<UContentToc>`，自动绑定当前文章 `body.toc.links` 与滚动高亮。

### 5.2 `layers/cover/` 封面生成器规范

* **完整功能保留，界面全新设计**：覆盖尺寸、背景、颜色、文字、图标、阴影、导出（PNG/SVG）等全部能力，前端交互与面板布局按 `@nuxt/ui` v4 重新设计。

* **禁止碎片化**：严禁拆成 8 个独立状态文件，统一收敛为 3 个内聚 composable：

  * `useCoverState.ts`：统一管理所有画布配置项，支持预设切换与一键重置。

  * `useCoverInteraction.ts`：处理背景图拖拽、缩放等画布交互。

  * `useCoverExport.ts`：处理字体等待与 Canvas/PNG/SVG 导出。

* **UI 与图标**：所有控制面板使用 `@nuxt/ui` v4 组件拼装；图标搜索直接调用 Iconify 公共 API。

### 5.3 友链规范

* **数据模型**：在 `content.config.ts` 中定义 `friends` 为 `data` 集合（`source: 'friends/*.json'`），字段为：`name`、`url`、`avatar`、`description`、`addedAt`。初始友链数据为空，`/friends` 页面需妥善处理 0 条数据的空状态。

* **审核工作流**：

  * `.github/ISSUE_TEMPLATE/friend-link.yml` 收集申请表单。

  * `.github/workflows/friend-link.yml` 监听指定标签（如 `friend-link`），解析并校验站点可访问性与字段格式，自动生成 `content/friends/<slug>.json` 并提交 PR；人工合并即触发各平台重新构建上线。

  * `.github/workflows/check-dead-links.yml` 定时巡检 `content/friends/*.json` 中的站点连通性，异常时自动创建 Issue 提醒。

## 6. 多平台部署与关键配置约定

### 6.1 多平台构建与 `routeRules`（核心）

* **严禁在 `nuxt.config.ts` 中写死 `nitro.preset`**，确保同一份代码可直接推送至任意平台自动构建。

* `nuxt.config.ts` 必须显式设置最新的 `compatibilityDate`（如 `'2026-12-01'`），并严格配置以下 `routeRules`：

  * `'/'`: `{ prerender: true }`

  * `'/posts/**'`: `{ prerender: true }`

  * `'/tags/**'`: `{ prerender: true }`

  * `'/friends'`: `{ prerender: true }`

  * `'/rss.xml'`: `{ prerender: true }`（**必须预渲染，防止边缘运行时查 SQLite 报错**）

  * `'/cover'`: `{ ssr: false }`

  * `'/api/**'`: `{ prerender: false }`

* **各平台适配**：

  * **Cloudflare Workers**：CI 自动识别或构建时注入 `NITRO_PRESET=cloudflare_module`；保留 `nitro.cloudflare: { deployConfig: true, nodeCompat: true }`，`wrangler.jsonc` 不手写 `main` 与 `assets`，不安装 `nitro-cloudflare-dev`。

  * **Vercel**：零配置自动识别（`vercel` 预设），Framework Preset 选 **Nuxt.js**，不覆盖 Output Directory。

  * **Netlify**：零配置自动识别（`netlify` 预设），Build Command 为 `pnpm build`。

  * **腾讯云 EdgeOne Pages (EO)**：通过 Git 或 EdgeOne CLI 识别 Nuxt 4 项目构建；如需手动指定预设，通过构建环境变量注入 `NITRO_PRESET`。

### 6.2 `/api/views` 边缘缓存与 Umami 环境变量

* `server/api/views.get.ts` 在返回 Umami 统计数据时，必须显式设置标准 HTTP 边缘缓存响应头：

  ```http
  Cache-Control: public, s-maxage=300, stale-while-revalidate=600
  ```

  由各平台 CDN 边缘节点统一接管缓存，彻底避免无服务器冷启动导致的频繁回源。

* 所有部署平台统一配置以下 4 个环境变量（由 Nuxt `runtimeConfig` 自动映射）：

  * `NUXT_PUBLIC_UMAMI_WEBSITE_ID`：Umami 站点 ID（前后端共用）

  * `NUXT_PUBLIC_UMAMI_SCRIPT_URL`：Umami 统计脚本地址（`@nuxt/scripts` 使用）

  * `NUXT_UMAMI_API_BASE`：Umami API 根地址（**仅服务端**，`runtimeConfig` 私有字段）

  * `NUXT_UMAMI_API_TOKEN`：Umami API Key / Token（**仅服务端**，严禁暴露给客户端）

## 7. 常用命令与提交前自检

```bash
pnpm install                                    # 安装依赖（pnpm v10+ 若拦截构建脚本，执行 pnpm approve-builds）
pnpm dev                                        # 启动本地开发服务器
pnpm build                                      # 通用构建（自动检测平台预设）
NITRO_PRESET=cloudflare_module pnpm build       # 本地显式构建 Cloudflare Workers 产物
pnpm preview                                    # 本地预览生产构建结果
pnpm typecheck                                  # 运行 nuxi typecheck 静态类型检查
pnpm lint                                       # 运行 ESLint 检查
```

* **提交前自检**：每次完成功能开发或改造后，必须确保 `pnpm typecheck`、`pnpm lint` 与 `pnpm build` 均能无报错通过。