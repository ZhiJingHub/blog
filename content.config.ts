import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    posts: defineCollection({
      type: 'page',
      source: 'posts/**/*.md',
      schema: z.object({
        title: z.string(),
        date: z.string(),
        description: z.string(),
        image: z.string().optional(),
        pinned: z.boolean().default(false),
        draft: z.boolean().default(false),
        updated: z.string().optional(),
        tags: z.array(z.string()).default([]),
        author: z.string().optional(),
      }),
    }),
    friends: defineCollection({
      type: 'data',
      source: 'friends/*.json',
      schema: z.object({
        name: z.string(),
        url: z.string(),
        avatar: z.string().nullable().optional(),
        description: z.string(),
        addedAt: z.string(),
        pinned: z.boolean().default(false),
      }),
    }),
  },
})