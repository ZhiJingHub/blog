<script setup lang="ts">
import { site } from '~~/shared/utils/site'

const config = useRuntimeConfig()

useSeoMeta({
  ogImage: `${site.url}${site.ogImage}`,
  twitterCard: 'summary_large_image',
  twitterImage: `${site.url}${site.ogImage}`,
})

const umamiScriptUrl = config.public.umamiScriptUrl

if (config.public.umamiWebsiteId) {
  let hostUrl: string | undefined

  if (umamiScriptUrl) {
    try {
      hostUrl = new URL(umamiScriptUrl).origin
    } catch {
      hostUrl = undefined
    }
  }

  useScriptUmamiAnalytics({
    websiteId: config.public.umamiWebsiteId,
    hostUrl,
    scriptInput: umamiScriptUrl ? { src: umamiScriptUrl } : undefined,
  })
}
</script>

<template>
  <UApp>
    <NuxtRouteAnnouncer />
    <NuxtLoadingIndicator color="var(--ui-primary)" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>