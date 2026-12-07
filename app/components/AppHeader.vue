<script setup lang="ts">
import { site } from '~~/shared/utils/site'
</script>

<template>
  <UHeader
    :title="site.title"
    to="/"
    :toggle="false"
    :ui="{ left: 'flex-none', center: '!flex flex-1 justify-center' }"
  >
    <template #left>
      <div class="w-[76px]" aria-hidden="true" />
    </template>

    <NuxtLink to="/" class="flex items-center gap-2" aria-label="返回首页">
      <NuxtImg
        :src="site.avatar"
        :alt="site.title"
        width="28"
        height="28"
        class="size-7 rounded-full"
      />
      <span class="font-medium text-highlighted">{{ site.title }}</span>
    </NuxtLink>

    <template #right>
      <UContentSearchButton collapsed :kbds="[]" label="搜索" icon="mdi:magnify" />
      <UColorModeButton />
    </template>
  </UHeader>
</template>