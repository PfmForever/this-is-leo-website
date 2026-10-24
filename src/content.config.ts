import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '*.mdoc', base: './content/posts' }),
  schema: z.object({
    title: z.string().min(1),
    number: z.string().regex(/^\d{3,}$/),
    channel: z.enum(['code', 'camera', 'drums']),
    subtitle: z.string().default(''),
    excerpt: z.string().min(1),
    date: z.coerce.date(),
    status: z.enum(['draft', 'published']).default('draft'),
    demo: z.boolean().default(false),
    cover: z.string().nullable().optional(),
    coverAlt: z.string().default(''),
  }),
});

export const collections = { posts };
