<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import { withPageTrailingSlash } from '~~/shared/utils/url'

const { data: navigation } = await useAsyncData('content-navigation', () => queryCollectionNavigation('posts'), {
  default: () => [],
})

const { data: searchFiles } = await useLazyAsyncData('content-search-sections', () => queryCollectionSearchSections('posts'), {
  server: false,
  default: () => [],
})

function normalizeNavigation(items: ContentNavigationItem[]): ContentNavigationItem[] {
  return items.map(item => ({
    ...item,
    path: item.path ? withPageTrailingSlash(item.path) : item.path,
    children: item.children?.length ? normalizeNavigation(item.children) : item.children,
  }))
}

const normalizedNavigation = computed(() => normalizeNavigation(navigation.value ?? []))
const normalizedFiles = computed(() => (searchFiles.value ?? []).map(file => ({
  ...file,
  id: withPageTrailingSlash(file.id),
})))
</script>

<template>
  <UContentSearch
    :navigation="normalizedNavigation"
    :files="normalizedFiles"
    placeholder="搜索文章..."
  />
</template>
