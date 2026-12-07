<script setup lang="ts">
const props = defineProps<{
  href?: string
  target?: string
  rel?: string
  class?: string
}>()

const isExternal = computed(() => /^https?:\/\//i.test(props.href ?? ''))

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
    :to="props.href"
    :target="props.target"
    class="font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"
  >
    <slot />
  </NuxtLink>
</template>