<script setup lang="ts">
import { site } from '~~/shared/utils/site'

const { data: friendData } = await useAsyncData('friends-list', () =>
  queryCollection('friends').all(),
)

const friends = computed(() =>
  [...(friendData.value ?? [])].sort((a, b) => {
    const pinnedDiff = Number(b.pinned === true) - Number(a.pinned === true)
    if (pinnedDiff !== 0) return pinnedDiff
    return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
  }),
)

const currentPage = ref(1)
const perPage = 12

const paginatedFriends = computed(() => {
  const start = (currentPage.value - 1) * perPage
  return friends.value.slice(start, start + perPage)
})

const { counts: viewCounts } = usePageViews(() => ['/friends'])

const applyUrl = `${site.repository}/issues/new?template=friend-link.yml`

const copiedKey = ref<string | null>(null)
let copiedTimer: ReturnType<typeof setTimeout> | undefined

async function copy(value: string, key: string) {
  try {
    await navigator.clipboard.writeText(value)
    copiedKey.value = key
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      copiedKey.value = null
    }, 1800)
  }
  catch {
    copiedKey.value = null
  }
}

onBeforeUnmount(() => clearTimeout(copiedTimer))

const ownInfo = computed(() => [
  { key: 'name', label: '站点名称', value: site.name },
  { key: 'url', label: '站点地址', value: site.url },
  { key: 'description', label: '站点描述', value: site.bio },
  { key: 'avatar', label: '头像地址', value: `${site.url}${site.avatar}` },
])

useSeoMeta({
  title: '友情链接',
  description: '友情链接页面，展示我的朋友们和他们的博客站点。',
})
</script>

<template>
  <UContainer class="py-12 sm:py-16">
    <div class="mx-auto max-w-6xl">
      <header class="mb-8">
        <p class="text-[11px] font-medium tracking-[0.2em] text-muted uppercase">
          Links
        </p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">
          友情链接
        </h1>
        <p class="mt-2 text-sm text-muted">
          这里是我的朋友们，欢迎互相访问交流
          <span class="mx-1.5 text-muted/40">·</span>
          <PageViews :count="viewCounts['/friends']?.pv" />
        </p>
      </header>

      <UCard class="mb-10">
        <div class="flex flex-col gap-6 sm:flex-row">
          <div class="flex shrink-0 flex-col items-center gap-3">
            <NuxtImg
              :src="site.avatar"
              :alt="site.author.name"
              width="80"
              height="80"
              class="size-20 rounded-full"
            />
            <span class="text-sm font-semibold text-highlighted">{{ site.author.name }}</span>
          </div>

          <div class="flex-1 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-semibold text-highlighted">
                我的友链信息
              </h2>
              <UButton
                :to="applyUrl"
                target="_blank"
                rel="noopener noreferrer"
                size="sm"
                variant="outline"
                icon="mdi:link-variant"
              >
                提交申请
              </UButton>
            </div>

            <p class="text-sm text-muted">
              欢迎交换友链。请先在你的站点添加本站信息，然后通过 GitHub Issue 提交申请。
            </p>

            <dl class="divide-y divide-default text-sm">
              <div
                v-for="item in ownInfo"
                :key="item.key"
                class="flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:gap-3"
              >
                <dt class="shrink-0 text-muted sm:w-20">
                  {{ item.label }}
                </dt>
                <dd class="min-w-0 flex-1">
                  <code class="break-all text-xs text-highlighted">{{ item.value }}</code>
                </dd>
                <UButton
                  :icon="copiedKey === item.key ? 'mdi:check' : 'mdi:content-copy'"
                  :label="copiedKey === item.key ? '已复制' : '复制'"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  @click="copy(item.value, item.key)"
                />
              </div>
            </dl>
          </div>
        </div>
      </UCard>

      <div class="mb-5 flex items-center justify-between">
        <h2 class="text-xl font-semibold text-highlighted">
          友链列表
          <span class="ml-1 text-sm font-normal text-muted">({{ friends.length }})</span>
        </h2>
      </div>

      <div v-if="friends.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <NuxtLink
          v-for="friend in paginatedFriends"
          :key="friend.url"
          :to="friend.url"
          target="_blank"
          rel="noopener noreferrer"
          class="block"
        >
          <UCard
            class="relative h-full transition-shadow hover:shadow-sm"
            :class="friend.pinned ? 'ring-primary/40' : ''"
          >
            <span
              v-if="friend.pinned"
              class="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border border-default bg-elevated px-2 py-0.5 text-[10px] font-medium tracking-wide text-primary"
            >
              <UIcon name="mdi:pin-outline" class="size-3" />
              置顶
            </span>
            <div class="flex items-start gap-4">
              <UAvatar
                :src="friend.avatar || undefined"
                :alt="friend.name"
                :text="friend.name.slice(0, 1)"
                size="lg"
                class="shrink-0"
              />

              <div class="min-w-0 flex-1" :class="friend.pinned ? 'pr-14' : ''">
                <p class="truncate font-semibold text-highlighted">
                  {{ friend.name }}
                </p>
                <p class="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">
                  {{ friend.description || '这个人很神秘，什么都没有写。' }}
                </p>
              </div>
            </div>
          </UCard>
        </NuxtLink>
      </div>

      <UEmpty
        v-else
        icon="mdi:account-multiple-outline"
        title="还没有友链"
        description="成为第一个交换友链的朋友吧。"
        :actions="[
          { label: '提交友链申请', to: applyUrl, target: '_blank', icon: 'mdi:link-variant' },
          { label: '查看 GitHub Issues', to: `${site.repository}/issues`, target: '_blank', variant: 'outline' },
        ]"
        class="py-16"
      />

      <div v-if="friends.length > perPage" class="mt-10 flex justify-center">
        <UPagination
          v-model:page="currentPage"
          first-icon="mdi:chevron-double-left"
          prev-icon="mdi:chevron-left"
          next-icon="mdi:chevron-right"
          last-icon="mdi:chevron-double-right"
          :total="friends.length"
          :items-per-page="perPage"
        />
      </div>
    </div>
  </UContainer>
</template>