# ZhiJing’s Blog

基于 **Nuxt 4 + Nuxt UI v4 + Nuxt Content v3** 的全功能个人博客。

项目采用 **构建期静态化 + 边缘无状态接口** 的架构：所有内容页、RSS、Sitemap 在构建阶段预渲染，只有 `/api/**` 运行在边缘函数中，可部署到 Cloudflare Workers、Vercel、Netlify 与腾讯云 EdgeOne Pages。

- 仓库：<https://github.com/ZhiJingHub/blog>

## 功能

### 博客

- 独立首页：头像、简介、社交入口、站点功能按钮
- 文章列表：双栏卡片、方形封面、标签筛选、分页
- 文章详情：
  - 编辑式头部（左侧标题/摘要，右侧方形封面）
  - 构建期 KaTeX、客户端按需 Mermaid
  - 代码高亮、代码复制、语言/文件名标签
  - MDC 提示框、表格横向滚动、块级公式横向滚动
  - 桌面端粘性目录、移动端折叠目录
  - 阅读进度条、字数/阅读时长/阅读量
  - 上一篇 / 下一篇
- 标签聚合页 `/tags/[tag]`
- 全局搜索：内容页顶部导航右侧搜索按钮，支持 `⌘/Ctrl + K`
- RSS `/rss.xml`
- Sitemap `/sitemap.xml` 与 Robots `/robots.txt`（由 `@nuxtjs/seo` 生成）

### 内容管理（Sveltia CMS）

- 后台地址：`/admin/`，纯静态页面，不参与 Nuxt 构建
- 使用 GitHub fine-grained access token 登录，无需 OAuth 代理
- 可视化表单 + Markdown 原文编辑文章，支持 `content/posts` 与 `content/friends`
- 保存即直接 commit 到 `main`，触发 Cloudflare 自动重建
- 媒体文件按文章 slug 写入 `public/posts/<slug>/img/`

### 封面生成器

独立 Nuxt Layer，路径 `/cover`，纯客户端渲染：

- 画布尺寸：1:1、4:3、16:9、21:9，可多选并分别导出
- 文本：左右文字、字号、字重、间距
- 字体：上传本地字体、读取系统字体
- 图标：Iconify 搜索、本地图片上传
- 图标背景：颜色、内边距、圆角、模糊、透明度
- 背景：颜色、透明度、本地图片、拖拽移动、滚轮/双指缩放、模糊
- 样式：文字/图标阴影、颜色同步、原色图标
- 导出：PNG 1x–4x、SVG、透明背景、多比例、多倍率

封面能力统一收敛为 3 个 composable：

- `useCoverState`
- `useCoverInteraction`
- `useCoverExport`

### 友链

- 数据文件：`content/friends/<slug>.json`
- 申请表单：GitHub Issue 模板
- Issue 审核通过后自动生成 JSON 并创建 PR
- 每周自动巡检死链，异常时创建或更新 Issue
- 初始数据为空，页面已实现空状态

### 阅读量

- Umami 统计脚本由 `@nuxt/scripts` 注入
- `/api/views` 作为 Umami Metrics 边缘缓存代理
- 返回标准缓存头：

```http
Cache-Control: public, s-maxage=300, stale-while-revalidate=600
```

## 技术栈

| 能力 | 方案 |
| --- | --- |
| 框架 | Nuxt 4（`app/` + `layers/` + `shared/`） |
| 语言 | TypeScript 严格模式 |
| 内容 | `@nuxt/content` v3（Markdown / MDC / 全文搜索） |
| 内容管理 | Sveltia CMS（Git-based，静态 `/admin/` 后台） |
| UI | `@nuxt/ui` v4 + Tailwind CSS v4 |
| 图标 | `@nuxt/icon` + MDI / Simple Icons |
| 图片 | `@nuxt/image`、WebP / AVIF 静态资源 |
| 字体 | `@nuxt/fonts` |
| SEO | `@nuxtjs/seo`（Sitemap / Robots / Schema.org） |
| 统计 | Umami + `@nuxt/scripts` |
| 图表 | Mermaid（客户端按需加载） |
| 包管理 | pnpm |

## 环境要求

- Node.js **22.19+**（推荐 24 LTS；当前开发环境为 Node 26）
- pnpm **10+**（当前使用 pnpm 12）

## 快速开始

```bash
pnpm install
pnpm dev
```

默认访问 <http://localhost:3000>。

### 常用命令

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 生产构建（自动检测部署平台） |
| `pnpm preview` | 预览生产构建 |
| `pnpm generate` | 生成纯静态站点 |
| `pnpm typecheck` | Nuxt TypeScript 类型检查 |
| `pnpm lint` | ESLint 检查 |

提交前必须通过：

```bash
pnpm typecheck
pnpm lint
pnpm build
```

## 环境变量

Umami 的公开配置已在 `nuxt.config.ts` 中提供默认值，通常只需要配置 API Token：

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `NUXT_PUBLIC_UMAMI_WEBSITE_ID` | Umami 站点 ID | 已内置 |
| `NUXT_PUBLIC_UMAMI_SCRIPT_URL` | Umami 统计脚本地址 | 已内置 |
| `NUXT_UMAMI_API_BASE` | Umami API 根地址（仅服务端） | `https://iwexe.dpdns.org/api` |
| `NUXT_UMAMI_API_TOKEN` | Umami API Token（仅服务端） | 无，需自行配置 |

未配置 Token 时 `/api/views` 返回 `0`，不影响页面渲染。

参考 `.env.example`，不要提交真实 Token。

## 内容管理（Sveltia CMS）

后台是 `public/admin/` 下的两个静态文件，不进入 Nuxt 构建，也不依赖数据库：

```text
public/admin/index.html   # Sveltia CMS 入口
public/admin/config.yml   # 内容集合与字段配置
```

部署后可访问：

```text
https://iwexe.de/admin/
```

> 部分平台也会自动处理 `/admin` 重定向；两个地址以部署后的实际访问结果为准。

### GitHub Token 登录

本轮使用 GitHub fine-grained personal access token 登录，不需要 OAuth 代理服务。

1. 使用 ZhiJingHub 账号登录 GitHub
2. 进入 **Settings → Developer settings → Personal access tokens → Fine-grained tokens**
3. 点击 **Generate new token**
4. 填写：

| 项目 | 值 |
| --- | --- |
| Resource owner | `ZhiJingHub` |
| Repository access | `Only select repositories` → `ZhiJingHub/blog` |
| Expiration | 按需设置，建议较短周期并定期轮换 |

5. 在 **Repository permissions** 中设置：

| 权限 | 级别 |
| --- | --- |
| Contents | Read and write |
| Metadata | Read-only（自动勾选） |

6. 生成后立即复制 Token
7. 打开后台登录页，粘贴 Token 登录

Token 只保存在浏览器本地，不要发到聊天、不要提交到仓库、不要写入 `.env` 或任何构建变量。

### 正文与字段

- 文章集合为 `content/posts`，使用 `nested` + `index_file: index`，新建文章生成 `content/posts/<slug>/index.md`
- 正文字段为 `widget: markdown`，直接编辑 Markdown 原文，不使用富文本/richtext 转换
- 现有文章日期为纯 `YYYY-MM-DD` 字符串，CMS 的 `date` / `updated` / `addedAt` 均使用 `YYYY-MM-DD`，不包含时间
- 文章媒体目录按现有习惯配置：
  - `media_folder: /public/posts/{{slug}}/img`
  - `public_folder: /posts/{{slug}}/img`
- 顶层默认媒体目录为 `public/images` / `/images`
- 友链集合为 `content/friends`，JSON 输出，头像字段使用外链字符串而不是图片上传字段

### 脚本版本与升级

`public/admin/index.html` 固定使用：

```text
https://unpkg.com/@sveltia/cms@5.6.7/dist/sveltia-cms.js
```

升级时只修改这一处版本号并提交部署即可，不使用浮动 `latest`。

### GitHub OAuth 登录

已配置 Sveltia CMS Authenticator：

```yaml
backend:
  name: github
  repo: ZhiJingHub/blog
  branch: main
  base_url: https://auth.iwexe.top
```

对应 GitHub App 的回调地址：

```text
https://auth.iwexe.top/callback
```

Sveltia Authenticator Worker 环境变量：

```text
GITHUB_CLIENT_ID
GITHUB_CLIENT_SECRET
ALLOWED_DOMAINS=iwexe.de
```

> 认证器本身的域名仍是 `auth.iwexe.top`，不随博客主域迁移。

配置完成后，后台登录页可同时使用：

- 使用 GitHub 登录
- 使用访问令牌登录

Token 和 OAuth Secret 都只保存在浏览器或 Cloudflare Worker 中，不进入仓库。

### 回滚

删除以下两个文件并重新部署即可：

```text
public/admin/index.html
public/admin/config.yml
```

Sveltia CMS 不参与构建、不修改运行时，删除后对站点内容与页面零影响。

## 内容写作

文章位于 `content/posts/<slug>/index.md`：

```yaml
---
title: 文章标题
date: 2026-05-30
description: 文章简介
image: /posts/hello-world/img/cover.webp # 可选，方形封面
pinned: false
draft: false
updated: 2026-06-01
tags:
  - Markdown
  - 写作
---

正文内容...
```

### Frontmatter 字段

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 文章标题 |
| `date` | 是 | 发布日期 |
| `description` | 是 | 列表与 SEO 描述 |
| `image` | 否 | 封面图，建议使用 1:1 方形图片 |
| `pinned` | 否 | 是否置顶 |
| `draft` | 否 | 草稿不会出现在列表中 |
| `updated` | 否 | 最后更新日期 |
| `tags` | 否 | 标签数组 |
| `author` | 否 | 作者 |

### Markdown 扩展

- KaTeX：`$...$`、`$$...$$`，构建期渲染
- Mermaid：` ```mermaid `，客户端按需加载
- MDC 提示框：

```md
::note
提示内容
::

::tip
提示内容
::

::warning
提示内容
::

::caution
提示内容
::
```

### 文章图片

- 配图放在 `public/posts/<slug>/img/`
- Markdown 中使用相对路径：

```md
![图片描述](img/example.webp)
```

`ProseImg` 会按当前文章路由补全路径，并支持点击查看大图。

- 图片请直接使用 WebP / AVIF
- 不要放入超过 100KB 的 SVG 或 Base64 位图
- 列表页封面为正方形，建议封面使用 1:1 构图

## 路由与渲染策略

| 路由 | 渲染方式 |
| --- | --- |
| `/` | 构建期预渲染，独立首页布局 |
| `/posts` | 构建期预渲染 |
| `/posts/**` | 构建期预渲染 |
| `/tags/**` | 构建期预渲染 |
| `/friends` | 构建期预渲染 |
| `/rss.xml` | 构建期预渲染 |
| `/sitemap.xml` | 构建期预渲染 |
| `/robots.txt` | 构建期预渲染 |
| `/cover` | 纯客户端渲染（`ssr: false`） |
| `/admin/` | `public/admin/` 静态页面，不参与构建 |
| `/api/**` | 运行时边缘函数 |

所有静态页面由 CDN 直接分发，不在运行时查询 Content SQLite，也不在运行时调用 `sharp`。

## 友链流程

### 数据格式

`content/friends/<slug>.json`：

```json
{
  "name": "站点名称",
  "url": "https://example.com",
  "avatar": "https://example.com/avatar.webp",
  "description": "站点描述",
  "addedAt": "2026-01-01"
}
```

### 自动审核

1. 通过 `.github/ISSUE_TEMPLATE/friend-link.yml` 提交申请
2. `.github/workflows/friend-link.yml` 校验字段、重复地址与站点可访问性
3. 管理员添加 `approved` 标签或回复 `/accept`
4. Actions 自动生成 JSON 并创建 PR
5. 合并 PR 后触发各平台重新构建

### 死链巡检

`.github/workflows/check-dead-links.yml` 每周日自动检测友链，异常时创建或更新巡检 Issue。

## 部署

`nuxt.config.ts` 不写死 `nitro.preset`，同一份代码可直接部署到多个平台。不同平台的核心差异只在 **构建环境、`NITRO_PRESET`、产物目录和环境变量**。

### 通用配置

所有平台都需要：

| 配置项 | 值 |
| --- | --- |
| Node.js | `22.19+`（推荐 24 LTS） |
| 包管理器 | pnpm `10+` |
| 安装命令 | `pnpm install --frozen-lockfile` |
| 构建命令 | `pnpm build` |
| 构建产物 | Nitro 自动输出到 `.output`，非静态平台不要手动覆盖 |
| 公开变量 | 已在 `nuxt.config.ts` 内置；如需覆盖请在**构建环境**中设置 |
| 服务端密钥 | `NUXT_UMAMI_API_TOKEN`，只在服务端读取，禁止暴露为公开变量 |

> 由于内容页、RSS、Sitemap 都是构建期预渲染，`NUXT_PUBLIC_UMAMI_*` 如果需要覆盖，必须在构建阶段注入，而不是只在运行时注入。

### 平台对照

| 平台 | NITRO_PRESET | 构建命令 | 产物 / 发布 | 必配环境变量 |
| --- | --- | --- | --- | --- |
| Cloudflare Workers | `cloudflare_module` | `NITRO_PRESET=cloudflare_module pnpm build` | `.output`，使用 `wrangler deploy` | `NUXT_UMAMI_API_TOKEN` |
| Vercel | 自动检测 `vercel` | `pnpm build` | 使用 Vercel Nuxt 预设，不覆盖 Output Directory | `NUXT_UMAMI_API_TOKEN` |
| Netlify | 自动检测 `netlify` | `pnpm build` | 使用 Netlify Nuxt 预设，不手动改 Publish Directory | `NUXT_UMAMI_API_TOKEN` |
| 腾讯云 EdgeOne Pages | 平台识别；必要时注入 | `pnpm build` | `.output` | `NUXT_UMAMI_API_TOKEN` |

### Cloudflare Workers

**构建环境**

```bash
NITRO_PRESET=cloudflare_module pnpm build
```

**部署**

```bash
pnpm dlx wrangler deploy
```

需要配置：

- `wrangler.jsonc`：仓库已提供，不手写 `main` 与 `assets`
- `compatibility_date`：已在 `wrangler.jsonc` 中设置
- `NITRO_PRESET=cloudflare_module`：Cloudflare 构建环境变量
- `NUXT_UMAMI_API_TOKEN`：通过 Workers 环境变量或 `wrangler secret put` 配置
- `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`：使用 CLI 自动部署时需要在 CI 中配置
- 如果使用 Cloudflare Workers Builds，Build Command 填 `pnpm build`，Deploy Command 填 `pnpm dlx wrangler deploy`

### Vercel

1. 导入 Git 仓库
2. Framework Preset 选择 **Nuxt.js**
3. Install Command：`pnpm install --frozen-lockfile`
4. Build Command：`pnpm build`
5. Output Directory 保持默认，不要覆盖
6. 在 Project Settings → Environment Variables 添加：
   - `NUXT_UMAMI_API_TOKEN`
   - 如需覆盖公开配置，再添加 `NUXT_PUBLIC_UMAMI_*` / `NUXT_UMAMI_API_BASE`

Vercel 会自动识别 pnpm 与 Nuxt，通常不需要设置 `NITRO_PRESET`。

### Netlify

1. 导入 Git 仓库
2. Build Command：`pnpm build`
3. Publish Directory 使用 Netlify 自动检测结果，不要手动改成 `dist`
4. 设置环境变量：
   - `NODE_VERSION=22.19.0`（或更高）
   - `NUXT_UMAMI_API_TOKEN`
5. 如果 Netlify 未自动识别 Nuxt，手动添加 `NITRO_PRESET=netlify` 后重新构建

### 腾讯云 EdgeOne Pages

1. 通过 Git 或 EdgeOne CLI 导入项目
2. 框架选择 Nuxt 4
3. Build Command：`pnpm build`
4. 构建产物：`.output`
5. Node.js：`22.19+`
6. 在平台环境变量中配置：
   - `NUXT_UMAMI_API_TOKEN`
   - 如需覆盖公开配置，再添加 `NUXT_PUBLIC_UMAMI_*` / `NUXT_UMAMI_API_BASE`
7. 如果平台未自动识别预设，按 EdgeOne Pages 文档注入对应的 `NITRO_PRESET`；通常 Nuxt 4 项目可直接构建

> EdgeOne Pages 需要支持服务端函数，否则 `/api/views` 无法运行，阅读量会保持为 0；静态内容页与 RSS 不受影响。

## 目录结构

```text
.
├── app/                         主博客
│   ├── assets/css/main.css      Tailwind / Nuxt UI 入口
│   ├── components/
│   │   ├── content/             ProseA / ProseImg / ProsePre
│   │   ├── AppHeader.vue
│   │   ├── AppFooter.vue
│   │   ├── BackToTop.vue
│   │   ├── GlobalSearch.vue
│   │   ├── MermaidBlock.client.vue
│   │   ├── PageViews.vue
│   │   ├── PostList.vue
│   │   └── ReadingProgress.vue
│   ├── composables/             阅读量等客户端逻辑
│   ├── layouts/                 default / home
│   ├── pages/                   首页、文章、标签、友链
│   ├── app.config.ts            Nuxt UI 主题
│   ├── app.vue
│   └── error.vue
├── layers/cover/                封面生成器 Layer
│   └── app/
│       ├── components/
│       ├── composables/         useCoverState / Interaction / Export
│       ├── pages/cover.vue
│       └── utils/
├── content/
│   ├── posts/                   Markdown 文章
│   └── friends/                 友链 JSON
├── shared/
│   ├── types/                   前后端共享类型
│   └── utils/                   站点配置、阅读时长
├── server/
│   ├── api/views.get.ts         Umami 阅读量代理
│   └── routes/rss.xml.ts        RSS 生成
├── public/
│   ├── avatar.webp
│   ├── og-image.webp
│   ├── default-cover.svg
│   ├── admin/                   Sveltia CMS 静态后台
│   ├── posts/                   文章配图
│   └── katex/                   KaTeX CSS 与字体
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── workflows/
├── content.config.ts            Content Zod Schema
├── nuxt.config.ts               Nuxt 核心配置
├── wrangler.jsonc               Cloudflare Workers 配置
└── README.md
```

## 设计约定

- 主界面保持黑白灰，仅社交图标使用品牌色
- 图标使用 MDI / Simple Icons 单色线性体系
- 页面头部统一使用「英文眉题 + 中文标题 + 左对齐说明」
- 首页、文章页、友链页、标签页只保留本页内容，不混入站点级侧栏
- 文章列表为双栏卡片，封面固定为正方形
- 封面生成器为独立 Layer，不与主博客业务耦合

## 说明

- 本项目未附带开源许可证，如需开源请自行添加 LICENSE