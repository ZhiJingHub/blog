<script setup lang="ts">
useSeoMeta({
  title: '封面制作',
  description: '在线封面图生成器，支持文字、Iconify 图标、本地图片、背景图、阴影与多种比例，导出 PNG / SVG。',
  robots: 'noindex',
})
</script>

<template>
  <UContainer class="max-w-7xl py-10 sm:py-12">
    <header class="mb-8">
      <p class="text-[11px] font-medium tracking-[0.2em] text-muted uppercase">
        Tool
      </p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">
        封面制作
      </h1>
      <p class="mt-2 text-sm text-muted">
        自定义文字、图标与背景，实时预览并导出 PNG / SVG。
      </p>
    </header>

    <CoverStudio />
  </UContainer>
</template>