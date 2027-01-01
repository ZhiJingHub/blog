<script setup lang="ts">
import type { NuxtError } from '#app'
import { site } from '~~/shared/utils/site'

const props = defineProps<{
  error: NuxtError
}>()

const statusCode = computed(() => props.error?.statusCode ?? 500)

const title = computed(() => {
  if (statusCode.value === 404) return '页面走丢了'
  if (statusCode.value === 500) return '服务器开小差了'
  return `错误 ${statusCode.value}`
})

const description = computed(() => {
  if (statusCode.value === 404) return '你访问的页面不存在或已被移除。'
  if (statusCode.value === 500) return '服务器遇到了一个错误，请稍后再试。'
  return props.error?.message || '发生了未知错误。'
})

useSeoMeta({
  title: () => `${statusCode.value} · ${title.value}`,
  description,
  robots: 'noindex',
})

useHead({
  titleTemplate: `%s · ${site.title}`,
})

function goHome() {
  clearError({ redirect: '/' })
}

function goPosts() {
  clearError({ redirect: '/posts/' })
}
</script>

<template>
  <UApp>
    <UError
      :error="{
        statusCode,
        statusMessage: title,
        message: description,
      }"
      :clear="false"
      :ui="{ root: 'min-h-screen' }"
    >
      <template #links>
        <UButton size="lg" icon="mdi:home" @click="goHome">
          返回首页
        </UButton>
        <UButton size="lg" variant="outline" icon="mdi:post-outline" @click="goPosts">
          浏览文章
        </UButton>
      </template>
    </UError>
  </UApp>
</template>