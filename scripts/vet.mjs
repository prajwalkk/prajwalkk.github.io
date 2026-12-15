#!/usr/bin/env node
// npm run vet -- <section>/<slug>
// Builds the site with this post in it (draft or not), runs the detector on the rendered page, takes
// screenshots at 390 and 1360 in both themes, and writes vetting/<section>/<slug>.md for the critique.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import { chromium } from 'playwright';
import { THEMES, VIEWPORTS, scanRendered } from './check-rendered.mjs';
import { COVER, content, postFiles, readPost, root } from './covers.mjs';
import { serve } from './serve.mjs';
import { PLACEHOLDER, postHash, records } from './vetting.mjs';

const name = process.argv[2];
const stop = (msg) => { console.error(msg); process.exit(1); };
if (!name) stop('Usage: npm run vet -- <section>/<slug>');
const hits = postFiles().map(readPost).filter((p) => {
  const id = relative(content, p.dir);
  return name === id || name === id.split('/')[1] || [p.dir, p.file].includes(resolve(name));
});
if (hits.length !== 1) stop(hits.length ? `"${name}" matches more than one post: use section/slug.` : `No post "${name}" in src/content/blog/.`);
const post = hits[0];
const id = relative(content, post.dir);

// The cover first: it adds a line to the front matter, which is part of what gets vetted
if ((!post.cover || post.cover === COVER) && !existsSync(join(post.dir, 'cover.png'))) {
  execFileSync('node', ['scripts/make-cover.mjs', id], { cwd: root, stdio: 'inherit' });
}
const hash = postHash(post.dir);

const dist = join(root, 'dist-vet');
execFileSync('npx', ['--no-install', 'astro', 'build', '--mode', 'checks'], { cwd: root, env: { ...process.env, VL_VET: id }, stdio: ['ignore', 'ignore', 'inherit'] });
const path = `/${id}/`;
const problems = await scanRendered(dist, [path]);

const shots = join(root, '.impeccable/vet', id.replace('/', '--'));
mkdirSync(shots, { recursive: true });
const server = await serve(dist);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  for (const viewport of VIEWPORTS) for (const theme of THEMES) {
    const [width, height] = viewport.split('x').map(Number);
    const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', colorScheme: theme, serviceWorkers: 'block' });
    await ctx.route((url) => url.origin !== server.base, (route) => route.abort());
    const page = await ctx.newPage();
    const res = await page.goto(`${server.base}${path}?theme=${theme}`, { waitUntil: 'networkidle' });
    if (res.status() !== 200) throw new Error(`${path}: HTTP ${res.status()}`);
    await page.evaluate(async () => {
      for (const img of document.images) img.loading = 'eager';
      await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
      await document.fonts.ready;
    });
    await page.screenshot({ path: join(shots, `${width}-${theme}.png`), fullPage: true });
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}

const record = join(records, `${id}.md`);
const was = existsSync(record) ? readFileSync(record, 'utf8') : '';
const same = was && parseFrontmatter(was).frontmatter.hash === hash;
const head = (verdict) => `---
post: ${id}
hash: ${hash}
detector: ${problems.length ? 'findings' : 'clean'}
verdict: ${verdict}   # pass or fail, set by whoever ran the critique
---`;
const body = same ? was.replace(/^---[\s\S]*?\n---/, '') : `

## Findings

${PLACEHOLDER}: run the Impeccable critique on the rendered page (390 and 1360, light and dark), fix what
is real, run npm run vet again, then list each finding and what was done. This file is public.]
`;
mkdirSync(dirname(record), { recursive: true });
writeFileSync(record, head(same ? parseFrontmatter(was).frontmatter.verdict : 'pending') + body);

console.log(`\nScreenshots: ${relative(root, shots)}/
Record:      ${relative(root, record)}
Page:        npm run dev, then http://localhost:4321${path}`);
if (problems.length) {
  for (const p of problems) console.error(p);
  stop(`\nThe detector found ${problems.length} problem(s) on the rendered page. Fix them and run this again.`);
}
console.log('Detector: clean. Next: the Impeccable critique of that page, then set the verdict.');
