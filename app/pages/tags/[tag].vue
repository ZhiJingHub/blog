<script setup lang="ts">
import type { PostListItem } from '~~/shared/types/post'
import { calculateReadingStats } from '~~/shared/utils/reading-time'

const route = useRoute()
const tag = computed(() => {
  const raw = route.params.tag
  return decodeURIComponent(Array.isArray(raw) ? raw[0] ?? '' : raw ?? '')
})

const { data: allPosts } = await useAsyncData(
  () => `tag-posts-${tag.value}`,
  () => queryCollection('posts')
    .where('draft', '=', false)
    .all(),
)

const posts = computed<PostListItem[]>(() => {
  return (allPosts.value ?? [])
    .filter(post => post.tags?.includes(tag.value))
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

const { counts: viewCounts } = usePageViews(() => posts.value.map(post => post.path))

useSeoMeta({
  title: () => `标签：${tag.value}`,
  description: () => `浏览标签「${tag.value}」下的全部文章。`,
})
</script>

<template>
  <UContainer class="py-12 sm:py-16">
    <div class="mx-auto max-w-5xl">
      <UButton
        to="/posts/"
        variant="ghost"
        size="sm"
        icon="mdi:arrow-left"
        class="mb-6 -ml-2"
      >
        返回文章列表
      </UButton>

      <header class="mb-8">
        <p class="text-[11px] font-medium tracking-[0.2em] text-muted uppercase">
          Tag
        </p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">
          #{{ tag }}
        </h1>
        <p class="mt-2 text-sm text-muted">
          共 {{ posts.length }} 篇文章
        </p>
      </header>

      <PostList v-if="posts.length" :posts="posts" :views="viewCounts" />

      <UEmpty
        v-else
        icon="mdi:file-question-outline"
        title="暂无文章"
        :description="`标签「${tag}」下还没有文章`"
        :actions="[{ label: '返回文章列表', to: '/posts/', color: 'primary' }]"
        class="py-16"
      />
    </div>
  </UContainer>
</template>