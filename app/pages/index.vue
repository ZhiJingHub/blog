<script setup lang="ts">
import { site } from '~~/shared/utils/site'

definePageMeta({
  layout: 'home',
})

useHead({
  titleTemplate: '%s',
})

useSeoMeta({
  title: site.title,
  description: site.description,
  ogTitle: site.title,
  ogDescription: site.description,
})

function isExternal(to: string): boolean {
  return /^https?:\/\//i.test(to)
}
</script>

<template>
  <section class="flex min-h-[calc(100svh-4.5rem)] items-center">
    <UContainer class="flex flex-col items-center gap-6 py-16 text-center sm:py-20">
      <NuxtImg
        :src="site.avatar"
        :alt="site.author.name"
        width="128"
        height="128"
        class="size-32 rounded-full"
      />

      <div class="space-y-2">
        <h1 class="text-4xl font-bold tracking-tight text-highlighted">
          {{ site.author.name }}
        </h1>
        <p class="text-lg text-muted">{{ site.bio }}</p>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-2">
        <UButton
          v-for="link in site.links"
          :key="link.name"
          :to="link.url"
          target="_blank"
          rel="noopener noreferrer"
          variant="outline"
          size="md"
        >
          <template #leading>
            <UIcon
              :name="link.icon"
              class="size-5"
              :style="link.color ? { color: link.color } : undefined"
            />
          </template>
          {{ link.name }}
        </UButton>
      </div>

      <USeparator class="max-w-xs" />

      <nav class="flex max-w-xl flex-wrap items-center justify-center gap-2" aria-label="站点入口">
        <UButton
          v-for="link in site.nav"
          :key="link.label"
          :to="link.to"
          :target="isExternal(link.to) ? '_blank' : undefined"
          :rel="isExternal(link.to) ? 'noopener noreferrer' : undefined"
          :icon="link.icon"
          :trailing-icon="isExternal(link.to) ? 'mdi:open-in-new' : undefined"
          variant="outline"
          size="md"
        >
          {{ link.label }}
        </UButton>
      </nav>
    </UContainer>
  </section>
</template>