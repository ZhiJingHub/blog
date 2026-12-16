<script setup lang="ts">
import { site } from '~~/shared/utils/site'

const year = new Date().getFullYear()
const { pv, uv } = useSiteStats()
const hasStats = computed(() => typeof pv.value === 'number' && typeof uv.value === 'number')
</script>

<template>
  <UFooter>
    <div class="flex flex-col items-center gap-3">
      <div class="flex items-center gap-1">
        <UButton
          v-for="link in site.links"
          :key="link.name"
          :to="link.url"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="link.name"
          color="neutral"
          variant="ghost"
          square
        >
          <template #leading>
            <UIcon
              :name="link.icon"
              class="size-5"
              :style="link.color ? { color: link.color } : undefined"
            />
          </template>
        </UButton>

        <UButton
          to="/rss.xml"
          icon="mdi:rss"
          aria-label="RSS 订阅"
          color="neutral"
          variant="ghost"
          square
        />
      </div>

      <p v-if="hasStats" class="text-xs text-muted tabular-nums">
        总访问 {{ pv?.toLocaleString('zh-CN') }} · 总访客 {{ uv?.toLocaleString('zh-CN') }}
      </p>

      <p class="text-xs text-muted">
        © {{ year }} {{ site.author.name }}
      </p>
    </div>
  </UFooter>
</template>