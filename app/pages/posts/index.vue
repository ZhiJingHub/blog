<script setup lang="ts">
import type { PostListItem } from '~~/shared/types/post'
import { calculateReadingStats } from '~~/shared/utils/reading-time'

const { data: postData } = await useAsyncData('posts-list', () =>
  queryCollection('posts')
    .where('draft', '=', false)
    .all(),
)

const posts = computed<PostListItem[]>(() => {
  return (postData.value ?? [])
    .sort((a, b) => {
      const pinnedDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))
      if (pinnedDiff !== 0) return pinnedDiff
      return new Date(b.date).getTime() - new Date(a.date).getTime()
    })
    .map((post) => {
      const stats = calculateReadingStats(post.body)

      return {
        path: post.path,
        title: post.title,
        description: post.description,
        date: post.date,
        image: post.image || undefined,
        pinned: post.pinned,
        tags: post.tags ?? [],
        words: stats.words,
        readingMinutes: stats.minutes,
        images: stats.images + (post.image ? 1 : 0),
      }
    })
})

const totalStats = computed(() => ({
  posts: posts.value.length,
  words: posts.value.reduce((sum, post) => sum + (post.words ?? 0), 0),
  images: posts.value.reduce((sum, post) => sum + (post.images ?? 0), 0),
}))

const selectedTag = ref<string | null>(null)
const currentPage = ref(1)
const perPage = 10

const allTags = computed(() => [...new Set(posts.value.flatMap(post => post.tags ?? []))].sort())

const filteredPosts = computed(() => {
  if (!selectedTag.value) return posts.value
  return posts.value.filter(post => post.tags?.includes(selectedTag.value as string))
})

const paginatedPosts = computed(() => {
  const start = (currentPage.value - 1) * perPage
  return filteredPosts.value.slice(start, start + perPage)
})

const emptyDescription = computed(() => {
  if (selectedTag.value) return `标签「${selectedTag.value}」下还没有文章`
  return '还没有发布任何文章'
})

const { counts: viewCounts } = usePageViews(() => paginatedPosts.value.map(post => post.path))

watch([selectedTag, () => filteredPosts.value.length], () => {
  currentPage.value = 1
})

function toggleTag(tag: string) {
  selectedTag.value = selectedTag.value === tag ? null : tag
}

useSeoMeta({
  title: '文章',
  description: '浏览全部文章，按标签筛选。',
})
</script>

<template>
  <UContainer class="py-12 sm:py-16">
    <div class="mx-auto max-w-6xl">
      <header class="mb-8">
        <p class="text-[11px] font-medium tracking-[0.2em] text-muted uppercase">
          Blog
        </p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">
          文章
        </h1>
        <p class="mt-2 text-sm text-muted">
          分享技术、想法和经验
        </p>
        <p class="mt-1 text-xs text-muted">
          共 {{ totalStats.posts }} 篇文章 · 总计 {{ totalStats.words.toLocaleString('zh-CN') }} 字 · {{ totalStats.images }} 张图片
        </p>
      </header>

      <div v-if="allTags.length" class="mb-6 flex flex-wrap gap-1.5">
        <UButton
          size="xs"
          class="rounded-full"
          :variant="selectedTag === null ? 'solid' : 'outline'"
          :color="selectedTag === null ? 'primary' : 'neutral'"
          @click="selectedTag = null"
        >
          全部
        </UButton>
        <UButton
          v-for="tag in allTags"
          :key="tag"
          size="xs"
          class="rounded-full"
          :variant="selectedTag === tag ? 'solid' : 'outline'"
          :color="selectedTag === tag ? 'primary' : 'neutral'"
          @click="toggleTag(tag)"
        >
          #{{ tag }}
        </UButton>
      </div>

      <PostList v-if="paginatedPosts.length" :posts="paginatedPosts" :views="viewCounts" />

      <UEmpty
        v-else
        icon="mdi:post-outline"
        title="暂无文章"
        :description="emptyDescription"
        class="py-16"
      />

      <div v-if="filteredPosts.length > perPage" class="mt-10 flex justify-center">
        <UPagination
          v-model:page="currentPage"
          first-icon="mdi:chevron-double-left"
          prev-icon="mdi:chevron-left"
          next-icon="mdi:chevron-right"
          last-icon="mdi:chevron-double-right"
          :total="filteredPosts.length"
          :items-per-page="perPage"
        />
      </div>
    </div>
  </UContainer>
</template>