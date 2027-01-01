<script setup lang="ts">
import type { PostListItem } from '~~/shared/types/post'
import type { ViewCounts } from '~~/shared/types/views'
import { withPageTrailingSlash } from '~~/shared/utils/url'

const props = withDefaults(defineProps<{
  posts: PostListItem[]
  views?: Record<string, ViewCounts>
}>(), {
  views: () => ({}),
})

const DEFAULT_COVER = '/default-cover.svg'
</script>

<template>
  <div class="grid gap-5 lg:grid-cols-2">
    <NuxtLink
      v-for="post in props.posts"
      :key="post.path"
      :to="withPageTrailingSlash(post.path)"
      class="group block h-full"
    >
      <UCard
        class="h-full overflow-hidden transition-shadow duration-200 group-hover:shadow-sm"
        :ui="{ body: 'p-0 sm:p-0' }"
      >
        <div class="flex h-full">
          <div class="relative aspect-square w-36 shrink-0 self-start overflow-hidden bg-elevated sm:w-44">
            <NuxtImg
              :src="post.image || DEFAULT_COVER"
              :alt="post.title"
              width="400"
              height="400"
              class="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <UBadge
              v-if="post.pinned"
              size="sm"
              variant="subtle"
              color="neutral"
              class="absolute top-2 left-2"
            >
              置顶
            </UBadge>
          </div>

          <div class="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
            <h2 class="line-clamp-2 text-base leading-snug font-semibold tracking-tight text-highlighted sm:text-lg">
              {{ post.title }}
            </h2>

            <p class="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
              {{ post.description }}
            </p>

            <div class="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-3 text-xs text-muted">
              <time :datetime="post.date">{{ formatDate(post.date) }}</time>
              <span v-if="post.readingMinutes">· 约 {{ post.readingMinutes }} 分钟</span>
              <template v-if="typeof props.views[post.path]?.pv === 'number'">
                <span>·</span>
                <PageViews :count="props.views[post.path]?.pv" />
              </template>
            </div>
          </div>
        </div>
      </UCard>
    </NuxtLink>
  </div>
</template>