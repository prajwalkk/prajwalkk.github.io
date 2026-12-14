import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Posts live in src/content/blog/<section>/<slug>/index.md(x), next to their pictures.
// The id is "<section>/<slug>", which is also the URL, same as on the old Hugo site.
const blog = defineCollection({
  loader: glob({
    pattern: '*/*/index.{md,mdx}',
    base: './src/content/blog',
    generateId: ({ entry }) => entry.replace(/\/index\.mdx?$/, ''),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      description: z.string(),
      tags: z.array(z.string()).default([]),
      status: z.enum(['batter', 'frying', 'crisp']).default('crisp'),
      audience: z.string().optional(),
      tested: z.array(z.object({ name: z.string(), value: z.string() })).optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      comments: z.boolean().default(true),
    }),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.{md,mdx}', base: './src/content/pages' }),
  schema: z.object({ title: z.string(), summary: z.string().optional() }),
});

export const collections = { blog, pages };
