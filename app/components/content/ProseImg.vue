<script setup lang="ts">
const props = withDefaults(defineProps<{
  src: string
  alt?: string
  width?: string | number
  height?: string | number
  title?: string
  class?: string
}>(), {
  alt: '',
  width: undefined,
  height: undefined,
  title: undefined,
  class: undefined,
})

const route = useRoute()
const open = ref(false)

/**
 * Nuxt Content v3 不会自动复制文章目录内的相对图片。
 * 约定配图放在 public/posts/<slug>/img/ 下，这里按当前路由补全相对路径。
 */
const resolvedSrc = computed(() => {
  const src = props.src

  if (!src || /^(?:https?:)?\/\//i.test(src) || src.startsWith('/') || src.startsWith('data:')) {
    return src
  }

  const base = route.path.replace(/\/+$/, '')
  return `${base}/${src.replace(/^\.?\//, '')}`
})
</script>

<template>
  <figure class="not-prose my-6">
    <button
      type="button"
      class="block w-full cursor-zoom-in overflow-hidden rounded-lg"
      :aria-label="`查看大图：${props.alt || props.title || '文章图片'}`"
      @click="open = true"
    >
      <NuxtImg
        :src="resolvedSrc"
        :alt="props.alt"
        :width="props.width"
        :height="props.height"
        loading="lazy"
        class="h-auto w-full rounded-lg"
      />
    </button>

    <figcaption v-if="props.alt || props.title" class="mt-2 text-center text-xs text-muted">
      {{ props.alt || props.title }}
    </figcaption>
  </figure>

  <UModal
    v-model:open="open"
    :title="props.alt || props.title || '图片预览'"
    :ui="{ content: 'sm:max-w-5xl' }"
  >
    <template #body>
      <NuxtImg
        :src="resolvedSrc"
        :alt="props.alt"
        class="mx-auto h-auto max-h-[80vh] w-auto max-w-full rounded-lg object-contain"
      />
    </template>
  </UModal>
</template>