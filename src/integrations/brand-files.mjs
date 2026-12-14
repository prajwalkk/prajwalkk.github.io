// Serves the brand kit's web icons and social cards from the single source in src/assets/brand/,
// at the site root (favicon.ico, site.webmanifest, ...) and at /social/. Old addresses keep working too.
import { cp, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join } from 'node:path';
import { mkdir } from 'node:fs/promises';

const brand = fileURLToPath(new URL('../assets/brand/', import.meta.url));
const files = {
  'favicon.ico': 'web/favicon.ico',
  'favicon.svg': 'web/favicon.svg',
  'apple-touch-icon.png': 'web/apple-touch-icon.png',
  'icon-192.png': 'web/icon-192.png',
  'icon-512.png': 'web/icon-512.png',
  'maskable-512.png': 'web/maskable-512.png',
  'site.webmanifest': 'web/site.webmanifest',
  'social/og-prajwalkk.png': 'social/og-prajwalkk.png',
  'social/og-vadey-loop.png': 'social/og-vadey-loop.png',
  // addresses the old site used
  'favicon-16x16.png': 'web/favicon-16.png',
  'favicon-32x32.png': 'web/favicon-32.png',
  'share.png': 'social/og-prajwalkk.png',
  'logo.svg': 'vadey-loop/vadey-loop-full.svg',
  'spinner.svg': 'motion/vada-ring.svg',
};
const types = { '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

export default function brandFiles() {
  return {
    name: 'vl-brand-files',
    hooks: {
      'astro:server:setup': ({ server }) => {
        server.middlewares.use(async (req, res, next) => {
          const src = files[(req.url ?? '').split('?')[0].replace(/^\//, '')];
          if (!src) return next();
          res.setHeader('Content-Type', types[extname(src)] ?? 'application/octet-stream');
          res.end(await readFile(join(brand, src)));
        });
      },
      'astro:build:done': async ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        for (const [to, from] of Object.entries(files)) {
          await mkdir(dirname(join(out, to)), { recursive: true });
          await cp(join(brand, from), join(out, to));
        }
        logger.info(`copied ${Object.keys(files).length} brand files`);
      },
    },
  };
}
