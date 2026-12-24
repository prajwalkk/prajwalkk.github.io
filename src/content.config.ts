import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { tagsOf } from './lib/tags.mjs';
import { curl } from './plugins/curl.mjs';

// The screenshot tests build from made-up content instead, so writing a post never changes them
const root = process.env.VL_CONTENT ?? './src/content';

// Front matter text that readers see, with typographic apostrophes
const words = z.string().transform(curl);

// Posts live in src/content/blog/<section>/<slug>/index.md(x), next to their pictures.
// The id is "<section>/<slug>", which is also the URL, same as on the old Hugo site.
const blog = defineCollection({
  loader: glob({
    pattern: '*/*/index.{md,mdx}',
    base: `${root}/blog`,
    generateId: ({ entry }) => entry.replace(/\/index\.mdx?$/, ''),
  }),
  schema: ({ image }) =>
    z.object({
      title: words.default(''),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      description: words.default(''),
      // "Raspberry Pi" and "raspberry-pi" are one tag; scripts/posts.mjs explains the ones that can’t be
      tags: z.array(z.coerce.string()).nullish().transform((t) => tagsOf(t ?? [])),
      status: z.enum(['batter', 'frying', 'crisp']).default('crisp'),
      audience: words.optional(),
      tested: z.array(z.object({ name: z.string(), value: z.string() })).optional(),
      cover: image().optional(),
      coverAlt: words.optional(),
      // A picture from the post’s folder, placed on its generated cover (scripts/make-cover.mjs)
      coverImage: image().optional(),
      comments: z.boolean().default(true),
    }),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.{md,mdx}', base: `${root}/pages` }),
  schema: z.object({ title: words, summary: words.optional() }),
});

export const collections = { blog, pages };
