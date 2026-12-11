import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { topicBySlug } from './data/topics';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    keyword: z.string(),
    topic: z.string().refine((slug) => slug === 'home' || topicBySlug.has(slug), '文章需关联已定义的专题'),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
  }),
});

const invisibleGuides = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/invisible-guides' }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    order: z.number().int().positive(),
    category: z.enum(['selection', 'devices', 'network', 'traffic', 'orders']),
  }),
});

export const collections = { articles, invisibleGuides };
