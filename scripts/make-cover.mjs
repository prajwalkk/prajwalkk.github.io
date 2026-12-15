#!/usr/bin/env node
// Makes a post’s cover.png (and its cover.json stamp) from the post’s front matter.
//   npm run cover -- tech-escapades/nokia-to-android    one or more posts (folder, section/slug or slug)
//   npm run cover -- --all                              every finished post that uses a generated cover
//   npm run cover -- --missing                          finished posts with no cover yet (publish.sh)
// A post with no `cover:` in its front matter gets `cover: ./cover.png`. Drafts are only touched when
// named, and a cover.png that neither this script nor git can bring back is never written over.
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { chromium } from 'playwright';
import { COVER, canReplace, content, postFiles, readPost, stampOf } from './covers.mjs';
import { launchOptions, renderCover } from './cover-render.mjs';

function find(name) {
  const hits = postFiles().map(readPost).filter((p) => {
    const id = relative(content, p.dir);
    return name === id || name === id.split('/')[1] || [p.dir, p.file].includes(resolve(name));
  });
  if (hits.length !== 1) throw new Error(hits.length ? `"${name}" matches more than one post: use section/slug.` : `No post "${name}" in src/content/blog/.`);
  return hits[0];
}

const missing = (p) => !p.draft && (!p.cover || p.cover === COVER) && !existsSync(join(p.dir, 'cover.png'));

const args = process.argv.slice(2);
if (!args.length) {
  console.error('Usage: npm run cover -- <post> | --all | --missing');
  process.exit(1);
}
const all = () => postFiles().map(readPost);
const posts = args[0] === '--all' ? all().filter((p) => !p.draft && p.cover === COVER) : args[0] === '--missing' ? all().filter(missing) : args.map(find);

for (const p of posts) if (p.cover && p.cover !== COVER) throw new Error(`${relative(content, p.dir)} uses ${p.cover} as its cover. Remove that line to use a generated one.`);
for (const p of posts) if (!canReplace(p)) throw new Error(`${relative(content, p.dir)}/cover.png was not made by this script and is not in git. Move it away first.`);
if (posts.length) {
  const browser = await chromium.launch(launchOptions);
  try {
    for (const p of posts) {
      const png = await renderCover(browser, p);
      writeFileSync(join(p.dir, 'cover.png'), png);
      writeFileSync(join(p.dir, 'cover.json'), `${JSON.stringify(stampOf(p, png), null, 2)}\n`);
      if (!p.cover) {
        const text = readFileSync(p.file, 'utf8');
        writeFileSync(p.file, text.replace(/^(---\r?\n[\s\S]*?\r?\n)---/, (_, head) => `${head}cover: ${COVER}\n---`));
      }
      console.log(`Cover: ${relative(process.cwd(), join(p.dir, 'cover.png'))} (${Math.round(statSync(join(p.dir, 'cover.png')).size / 1024)} KB)${p.draft ? ', a draft: leave it untracked' : ''}`);
    }
  } finally {
    await browser.close();
  }
}
