---
title: Markdown 语法速查手册
date: 2026-12-09
description: 本文档展示本博客支持的所有 Markdown 语法，包括代码高亮、数学公式、Mermaid 图表、MDC 提示框等扩展语法。可作为写作时的参考模板。
image: /posts/hello-world/img/cover.svg
pinned: false
draft: false
updated: ''
tags:
  - Markdown
  - 写作
author: ''
---

## 标题

支持六级标题，`#` 到 `######`：

# 一级标题

## 二级标题

### 三级标题

#### 四级标题

##### 五级标题

###### 六级标题

## 文本样式

**加粗文本**、*斜体文本*、~~删除线~~、***加粗斜体***。

行内代码用反引号包裹：`console.log('hello')`。

段落之间空一行即可分隔。行末加两个空格可实现  
手动换行。

> 这是一段引用文本。支持嵌套：
>
> > 二级引用

## 列表

无序列表：

- 第一项
- 第二项
  - 嵌套项 A
  - 嵌套项 B
- 第三项

有序列表：

1. 步骤一
2. 步骤二
3. 步骤三

任务列表：

- [x] 已完成的任务
- [ ] 待办任务
- [ ] 另一个待办

## 链接与图片

普通链接：[SvelteKit 官网](https://kit.svelte.dev)

自动链接：https://svelte.dev

文章配图放在 `public/posts/<slug>/img/` 目录下，Markdown 中写相对路径即可，`ProseImg` 会按当前文章路由自动补全。请直接使用 WebP / AVIF 等已优化格式：

```md
![图片描述](img/example.webp)
```

外部链接会自动在新标签页打开，并添加 `rel="noopener noreferrer"`。

## 表格

| 功能 | 语法 | 说明 |
|------|------|------|
| 加粗 | `**文本**` | 双星号包裹 |
| 斜体 | `*文本*` | 单星号包裹 |
| 代码 | `` `代码` `` | 反引号包裹 |
| 删除线 | `~~文本~~` | 双波浪线包裹 |

## 代码高亮

支持多种语言的语法高亮，使用 [rehype-pretty-code](https://rehype-pretty.pages.dev/) + `github-dark` 主题。

JavaScript：

```js
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

const result = fibonacci(10);
console.log(`F(10) = ${result}`);
```

TypeScript：

```ts
interface Post {
  slug: string;
  metadata: {
    title: string;
    date: string;
    pinned: boolean;
  };
}

function sortByDate(posts: Post[]): Post[] {
  return posts.sort((a, b) => new Date(b.metadata.date).getTime() - new Date(a.metadata.date).getTime());
}
```

Python：

```python
def quicksort(arr: list[int]) -> list[int]:
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)
```

CSS：

```css
.prose pre {
  background-color: transparent;
  padding: 0;
  overflow-x: auto;
}

.prose code {
  border-radius: 0.25rem;
  background-color: var(--muted);
  padding: 0.125rem 0.375rem;
}
```

JSON：

```json
{
  "name": "sveltekit-blog",
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite dev",
    "build": "vite build"
  }
}
```

Shell：

```bash
pnpm install
pnpm dev
pnpm build
```

行内高亮也支持：使用 `const x = 42` 这样的写法即可。

## 数学公式（KaTeX）

行内公式用单个 `$` 包裹：质能方程 $E = mc^2$，欧拉公式 $e^{i\pi} + 1 = 0$。

块级公式用 `$$` 包裹（单行写法）：

$$\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}$$

块级公式也可以用多行写法（`$$` 独占一行）：

$$
\nabla \times \mathbf{E} = -\frac{\partial \mathbf{B}}{\partial t}
$$

更复杂的例子：

$$
f(x) = \frac{1}{\sigma\sqrt{2\pi}} e^{-\frac{(x-\mu)^2}{2\sigma^2}}
$$

求和与积分：

$$
\sum_{i=1}^{n} i^2 = \frac{n(n+1)(2n+1)}{6}
$$

极限：

$$
\lim_{x \to 0} \frac{\sin x}{x} = 1
$$

## Mermaid 图表

使用 `mermaid` 语言的代码块即可渲染流程图、时序图等，支持暗色模式自动切换主题。

流程图：

```mermaid
graph TD
    A[开始] --> B{条件判断}
    B -->|是| C[执行操作 A]
    B -->|否| D[执行操作 B]
    C --> E[结束]
    D --> E
```

时序图：

```mermaid
sequenceDiagram
    participant 浏览器
    participant 服务器
    participant 数据库
    浏览器->>服务器: GET /posts
    服务器->>数据库: 查询文章
    数据库-->>服务器: 返回数据
    服务器-->>浏览器: 渲染页面
```

饼图：

```mermaid
pie title 技术栈占比
    "Svelte" : 40
    "TypeScript" : 30
    "CSS" : 20
    "其他" : 10
```

## 提示框（Callout）

使用 Nuxt UI 的 MDC 提示框语法，支持多种语义类型：

::note
这是一条 Note 提示，用于补充说明信息。
::

::tip
这是一条 Tip 提示，用于分享有用的技巧。
::

::warning
这是一条 Warning 提示，用于警告潜在问题。
::

::caution
这是一条 Caution 提示，用于提醒危险操作。
::

提示框内支持 Markdown 格式：

::tip
你可以在这里使用 **加粗**、`代码`、[链接](https://example.com) 等格式。
::

## 分隔线

用三个 `-` 或 `*` 创建水平分隔线：

---

## 排版美化（Smartypants）

自动转换引号和破折号：

- "双引号" 会变成弯引号
- '单引号' 也会变成弯引号
- 三个连字符 --- 变成长破折号 —
- 两个连字符 -- 变成短破折号 –

## Frontmatter 字段说明

```yaml
---
title: '文章标题'          # 必填，页面标题
date: '2026-05-30'         # 必填，发布日期
description: '文章简介'     # 必填，用于列表展示和 SEO
image: 'img/cover.png'     # 可选，封面图（相对路径或绝对路径）
pinned: false              # 可选，置顶文章
draft: false               # 可选，草稿不显示在列表中
updated: '2026-06-01'     # 可选，最后更新日期
---
```

## 写作提示

- 文章配图放在 `public/posts/<slug>/img/` 目录下，使用 WebP / AVIF 格式，Markdown 中写相对路径
- 外部链接自动在新标签页打开，无需手动添加 `target="_blank"`
- 字数、阅读时间、图片数量在构建时自动计算，无需手动维护
- 置顶文章始终排在列表最前面，同置顶按日期降序
