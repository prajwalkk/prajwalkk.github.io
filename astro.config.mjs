// @ts-check
import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import { transformerMetaHighlight, transformerNotationDiff, transformerNotationHighlight } from '@shikijs/transformers';
import brandFiles from './src/integrations/brand-files.mjs';
import checkPosts from './src/integrations/check-posts.mjs';
import copyPostFiles from './src/integrations/copy-post-files.mjs';
import rehypeFigures from './src/plugins/rehype-figures.mjs';
import rehypeLinks from './src/plugins/rehype-links.mjs';
import rehypeNotes from './src/plugins/rehype-notes.mjs';
import rehypeCodeFrame from './src/plugins/rehype-code-frame.mjs';
import { codeMeta } from './src/plugins/shiki-code-meta.mjs';
// The current edition's code colours (see src/editions/current.ts)
import { codeTheme } from './src/editions/2026-darshini/code-theme.mjs';

const site = 'https://prajwalkk.github.io';

export default defineConfig({
  site,
  // The screenshot tests (tests/visual/) build elsewhere, with their own content cache
  ...(process.env.VL_CONTENT && { outDir: './dist-visual', cacheDir: './node_modules/.astro-visual' }),
  // `npm run vet` builds apart from dist/, since its post may be a draft
  ...(process.env.VL_VET && { outDir: './dist-vet' }),
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [checkPosts(), vue(), mdx(), copyPostFiles(), brandFiles()],
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeFigures, [rehypeLinks, { site }], rehypeNotes, rehypeCodeFrame],
    }),
    shikiConfig: {
      theme: codeTheme,
      wrap: false,
      transformers: [codeMeta(), transformerMetaHighlight(), transformerNotationHighlight(), transformerNotationDiff()],
    },
  },
  // URLs from the old Hugo site that have no page of their own now
  redirects: {
    '/posts': '/blog/',
    '/categories': '/tags/',
    '/search': '/blog/',
    '/page/1': '/',
  },
});
