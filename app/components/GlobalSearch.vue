<script setup lang="ts">
const { data: navigation } = await useAsyncData('content-navigation', () => queryCollectionNavigation('posts'), {
  default: () => [],
})

const { data: searchFiles } = await useLazyAsyncData('content-search-sections', () => queryCollectionSearchSections('posts'), {
  server: false,
  default: () => [],
})
</script>

<template>
  <UContentSearch
    :navigation="navigation ?? []"
    :files="searchFiles ?? []"
    placeholder="搜索文章..."
  />
</template>