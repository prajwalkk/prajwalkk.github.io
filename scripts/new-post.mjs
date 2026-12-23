#!/usr/bin/env node
// Starts a post: makes its folder and a draft from templates/post.mdx, dated today.
//   npm run new -- gaming "Why I still play Age of Empires"
//   npm run new -- gaming "Why I still play Age of Empires" aoe      the last word picks a shorter address
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { sections } from '../src/lib/site.ts';
import { content, root } from './covers.mjs';
import { SLUG, slugOf } from './posts.mjs';

const stop = (msg) => { console.error(msg); process.exit(1); };
const [section, title, address] = process.argv.slice(2);
const names = sections.map((s) => s.slug);
if (!section || !title?.trim()) stop(`Usage: npm run new -- <section> "Title"\nSections: ${names.join(', ')}`);
if (!names.includes(section)) stop(`There is no section "${section}". Use one of: ${names.join(', ')}`);
const slug = address ?? slugOf(title);
if (!SLUG.test(slug)) stop(`"${slug}" can't be an address. Add one after the title, in small letters, numbers and hyphens.`);
const dir = join(content, section, slug);
if (existsSync(dir)) stop(`${section}/${slug} already exists, so nothing was changed.`);

const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const draft = readFileSync(join(root, 'templates/post.mdx'), 'utf8').replace(/\r\n/g, '\n')
  .replace(/^# (Copy this folder|Sections:).*\n/gm, '')
  .replace(/^title: .*$/m, () => `title: ${JSON.stringify(title.trim())}`)
  .replace(/^date: .*$/m, `date: ${today}`)
  // The examples stay in the template: a new draft starts empty, so it builds straight away
  .replace(/^(---\n[\s\S]*?\n---\n)[\s\S]*$/, '$1\nOpening paragraph.\n');
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'index.mdx'), draft);
console.log(`Draft:   src/content/blog/${section}/${slug}/index.mdx (put its pictures in the same folder)
See it:  npm run dev, then http://localhost:4321/${section}/${slug}/
Blocks:  templates/post.mdx shows pictures, code, notes and diagrams
Then:    npm run vet -- ${section}/${slug}`);
