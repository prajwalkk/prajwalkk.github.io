#!/usr/bin/env node
// Checks that every post folder can be dropped in as it is, and says what to fix in plain words.
// Runs before every build and in `npm run dev` (src/integrations/check-posts.mjs) and in `npm test`.
//   npm run check:posts
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import { sections } from '../src/lib/site.ts';
import { goodTag } from '../src/lib/tags.mjs';
import { content, slashed } from './covers.mjs';

export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const STATUS = ['batter', 'frying', 'crisp'];
const names = sections.map((s) => s.slug);

// The live site runs on Linux, where Photo.JPG and photo.jpg are two files. Windows and macOS hide the difference.
function fileProblem(dir, path) {
  const file = resolve(dir, path);
  const folder = dirname(file);
  if (!existsSync(folder)) return `"${path}" is not there`;
  const files = readdirSync(folder);
  if (files.includes(basename(file))) return;
  const near = files.find((f) => f.toLowerCase() === basename(file).toLowerCase());
  return near ? `"${path}" is called "${near}" on disk: match the capitals exactly` : `"${path}" is not in the post's folder`;
}

/** Why each post under `blog` can't be built as it is. Empty means all are fine. */
export function postProblems(blog = content) {
  const out = [];
  const files = existsSync(blog) ? readdirSync(blog, { recursive: true }).map(slashed).filter((f) => /\.mdx?$/.test(f)).sort() : [];
  const seen = new Set();
  for (const f of files) {
    const say = (msg) => out.push(`${f}: ${msg}.`);
    const parts = f.split('/');
    if (parts.length !== 3 || !/^index\.mdx?$/.test(parts[2])) {
      say('a post is a folder: <section>/<post-name>/index.md or index.mdx. This file would not show up anywhere');
      continue;
    }
    const [section, slug] = parts;
    const dir = join(blog, section, slug);
    if (!names.includes(section)) say(`there is no section "${section}". Use one of: ${names.join(', ')}`);
    if (!SLUG.test(slug)) say(`the folder name is the address, so use small letters, numbers and single hyphens, like "${slugOf(slug) || 'my-post'}"`);
    if (seen.has(`${section}/${slug}`)) say('this folder has both index.md and index.mdx. Keep one');
    seen.add(`${section}/${slug}`);

    const text = readFileSync(join(dir, parts[2]), 'utf8');
    let d;
    try {
      d = parseFrontmatter(text).frontmatter;
    } catch (e) {
      say(`the front matter (between the --- lines) can't be read: ${e.message.split('\n')[0]}`);
      continue;
    }
    if (!Object.keys(d).length) {
      say('it has no front matter. Start the file with --- and at least a title, date and description (see templates/post.mdx)');
      continue;
    }
    const finished = d.draft !== true;
    if (typeof d.draft === 'string') say('draft must be true or false, without quotes');
    // A draft may still be missing its words; a finished post may not
    if (typeof (d.title ?? '') !== 'string') say('put the title in quotes');
    else if (finished && !d.title?.trim()) say('it needs a title');
    if (typeof (d.description ?? '') !== 'string') say('put the description in quotes');
    else if (finished && !d.description?.trim()) say('it needs a description: one sentence, shown in lists, feeds and link previews');
    if (!d.date) say('it needs a date, like date: 2026-12-31');
    for (const key of ['date', 'updated']) if (d[key] && Number.isNaN(new Date(d[key]).getTime())) say(`${key} "${d[key]}" is not a date. Write it like 2026-12-31`);
    if (d.status !== undefined && !STATUS.includes(d.status)) say(`status "${d.status}" is not one of ${STATUS.join(', ')}`);
    if (d.tags !== undefined && d.tags !== null && !Array.isArray(d.tags)) say('tags is a list: tags: [android, nokia]');
    for (const t of Array.isArray(d.tags) ? d.tags : []) if (!goodTag(t)) say(`tag "${t}" can't be an address. Use letters, numbers and hyphens (csharp, ci-cd)`);
    for (const key of ['cover', 'coverImage']) {
      const why = d[key] && fileProblem(dir, String(d[key]));
      if (why) say(`${key}: ${why}`);
    }
    // Pictures in the text, leaving code out
    const body = text.replace(/^\uFEFF?---[\s\S]*?\n---/, '').replace(/^(```+|~~~+)[\s\S]*?^\1/gm, '').replace(/`[^`\n]*`/g, '');
    for (const m of body.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)/g)) {
      if (/^([a-z]+:|\/)/i.test(m[1])) continue;
      const why = fileProblem(dir, decodeURI(m[1]));
      if (why) say(`picture ${why}`);
    }
  }
  return out;
}

/** "What's new in C++?" becomes "whats-new-in-c" */
export const slugOf = (title) => title.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = postProblems();
  for (const p of problems) console.error(p);
  console.log(problems.length ? `\nPosts: ${problems.length} thing(s) to fix.` : 'Posts: every post folder is ready to build.');
  process.exit(problems.length ? 1 : 0);
}
