<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import { calculateReadingStats } from '~~/shared/utils/reading-time'
import { site } from '~~/shared/utils/site'
import { withPageTrailingSlash } from '~~/shared/utils/url'

const route = useRoute()
const path = computed(() => (route.path.replace(/\/+$/, '') || '/'))

const { data: page } = await useAsyncData(
  () => `post-${path.value}`,
  () => queryCollection('posts').path(path.value).first(),
)

if (!page.value || page.value.draft) {
  throw createError({ statusCode: 404, statusMessage: '文章不存在', fatal: true })
}

const post = computed(() => page.value)

const { data: surround } = await useAsyncData(
  () => `post-surround-${path.value}`,
  () => queryCollectionItemSurroundings('posts', path.value),
  { default: (): ContentNavigationItem[] => [] },
)

const surroundLinks = computed(() => (surround.value ?? [])
  .filter((item): item is ContentNavigationItem => Boolean(item))
  .map(item => ({
    ...item,
    path: withPageTrailingSlash(item.path),
  })))

const stats = computed(() => calculateReadingStats(post.value?.body))
const tocLinks = computed(() => post.value?.body?.toc?.links ?? [])
const tags = computed(() => post.value?.tags ?? [])

const { counts: viewCounts } = usePageViews(() => [path.value])

function absoluteUrl(value: string) {
  if (/^https?:\/\//i.test(value)) return value
  return `${site.url}${value.startsWith('/') ? '' : '/'}${value}`
}

const ogImage = computed(() => {
  const image = post.value?.image
  return image ? absoluteUrl(image) : `${site.url}${site.ogImage}`
})

useHead({
  link: [
    { rel: 'stylesheet', href: '/katex/katex.min.css' },
  ],
})

useSeoMeta({
  title: () => post.value?.title,
  description: () => post.value?.description,
  ogType: 'article',
  ogTitle: () => post.value?.title,
  ogDescription: () => post.value?.description,
  ogImage: () => ogImage.value,
  twitterCard: 'summary_large_image',
  articlePublishedTime: () => post.value?.date,
  articleModifiedTime: () => post.value?.updated || post.value?.date,
})
</script>

<template>
  <div v-if="post">
    <ReadingProgress />

    <UPage>
      <UContainer class="py-10 sm:py-14">
      <UPageBody>
        <article class="mx-auto max-w-3xl">
          <UButton
            to="/posts/"
            variant="ghost"
            size="sm"
            icon="mdi:arrow-left"
            class="mb-6 -ml-2"
          >
            返回文章列表
          </UButton>

          <header
            class="mb-10 grid gap-6"
            :class="post.image ? 'sm:grid-cols-[minmax(0,1fr)_220px] sm:items-start sm:gap-8' : ''"
          >
            <div class="min-w-0">
              <div class="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
                <span v-if="post.pinned" class="font-medium text-highlighted">置顶</span>
                <time :datetime="post.date">{{ formatDate(post.date) }}</time>
                <span>· {{ stats.words.toLocaleString('zh-CN') }} 字</span>
                <span>· 约 {{ stats.minutes }} 分钟</span>
                <span v-if="post.updated">· 更新于 {{ formatDate(post.updated) }}</span>
                <span>·</span>
                <PageViews :count="viewCounts[path]?.pv" :uv="viewCounts[path]?.uv" />
              </div>

              <h1 class="text-3xl font-semibold tracking-tight text-balance text-highlighted sm:text-4xl">
                {{ post.title }}
              </h1>

              <p class="mt-4 text-base leading-relaxed text-muted">
                {{ post.description }}
              </p>

              <div v-if="tags.length" class="mt-4 flex flex-wrap gap-2 text-xs text-muted">
                <NuxtLink
                  v-for="tag in tags"
                  :key="tag"
                  :to="withPageTrailingSlash(`/tags/${encodeURIComponent(tag)}`)"
                  class="rounded-full border border-default px-2.5 py-1 transition-colors hover:bg-elevated/50 hover:text-highlighted"
                >
                  #{{ tag }}
                </NuxtLink>
              </div>
            </div>

            <NuxtImg
              v-if="post.image"
              :src="post.image"
              :alt="post.title"
              class="mx-auto aspect-square w-full max-w-56 rounded-lg border border-default object-cover sm:mx-0 sm:max-w-none"
            />
          </header>

          <UContentToc
            :links="tocLinks"
            title="目录"
            highlight
            class="mb-8 lg:hidden"
          />

          <div class="article-prose">
            <ContentRenderer :value="post" class="max-w-none" />
          </div>

          <ClientOnly>
            <ArticleComments :path="path" />
          </ClientOnly>

          <UContentSurround
            v-if="surroundLinks.length"
            :surround="surroundLinks"
            class="mt-14"
          />

          <footer class="mt-12 flex flex-col gap-3 border-t border-default pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
              最后更新于 {{ formatDate(post.updated || post.date) }} · 全文 {{ stats.words.toLocaleString('zh-CN') }} 字
            </p>
            <UButton
              to="/posts/"
              variant="ghost"
              size="sm"
              icon="mdi:arrow-left"
            >
              返回文章列表
            </UButton>
          </footer>
        </article>
      </UPageBody>
    </UContainer>

      <template #right>
        <div class="sticky top-24 hidden max-h-[calc(100vh-8rem)] w-56 overflow-y-auto py-14 pr-4 lg:block">
          <UContentToc
            v-if="tocLinks.length"
            :links="tocLinks"
            title="目录"
            highlight
          />
        </div>
      </template>
    </UPage>
  </div>
</template>