<script setup lang="ts">
import { withPageTrailingSlash } from '~~/shared/utils/url'

const props = defineProps<{
  href?: string
  target?: string
  rel?: string
  class?: string
}>()

const isExternal = computed(() => /^https?:\/\//i.test(props.href ?? ''))

const resolvedHref = computed(() => {
  const href = props.href
  if (!href || !href.startsWith('/')) return href

  const pathname = href.split(/[?#]/)[0] ?? ''
  if (
    pathname === '/posts'
    || pathname === '/friends'
    || pathname === '/cover'
    || pathname.startsWith('/posts/')
    || pathname.startsWith('/tags/')
  ) {
    return withPageTrailingSlash(href)
  }

  return href
})

const externalRel = computed(() => {
  const tokens = new Set(['noopener', 'noreferrer'])

  for (const token of (props.rel ?? '').split(/\s+/)) {
    if (token) tokens.add(token)
  }

  return [...tokens].join(' ')
})
</script>

<template>
  <a
    v-if="isExternal"
    :href="props.href"
    target="_blank"
    :rel="externalRel"
    class="font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"
  >
    <slot />
  </a>
  <NuxtLink
    v-else
    :to="resolvedHref"
    :target="props.target"
    class="font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"
  >
    <slot />
  </NuxtLink>
</template>