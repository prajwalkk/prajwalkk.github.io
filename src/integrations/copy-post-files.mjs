// Copies each post's pictures to the post's own URL too (/tech-escapades/<slug>/photo.jpg),
// as the Hugo site served them. Old links keep working and the Markdown copy can point at them.
import { cp, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, relative, resolve } from 'node:path';

export default function copyPostFiles() {
  return {
    name: 'vl-copy-post-files',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const src = resolve(process.env.VL_CONTENT ?? fileURLToPath(new URL('../content', import.meta.url)), 'blog');
        const out = fileURLToPath(dir);
        let n = 0;
        for (const e of await readdir(src, { recursive: true, withFileTypes: true })) {
          if (!e.isFile() || /\.(md|mdx)$/.test(e.name) || e.name === 'cover.json') continue; // cover.json is the cover’s build stamp
          const from = join(e.parentPath, e.name);
          await cp(from, join(out, relative(src, from)));
          n++;
        }
        logger.info(`copied ${n} post files to their old URLs`);
      },
    },
  };
}
