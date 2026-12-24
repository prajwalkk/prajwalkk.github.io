#!/usr/bin/env node
// Every finished post needs a passing critique record for its current content (DESIGN.md §10).
// The record is vetting/<section>/<slug>.md, written by `npm run vet` and filled in by the critique.
// publish.sh runs this, and npm test does too, so CI and the daily build can't skip it.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import { content, idOf, root, slashed } from './covers.mjs';

export const records = join(root, 'vetting');
export const PLACEHOLDER = '[CRITIQUE';

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

/**
 * A post's content: its text and pictures. The generated cover is left out (npm test keeps it in step),
 * and so is the `draft:` line, so that publishing a vetted draft doesn't ask for a second critique.
 */
export function postHash(dir) {
  const generated = existsSync(join(dir, 'cover.json')) ? new Set(['cover.json', 'cover.png']) : new Set();
  const hash = createHash('sha256');
  for (const file of walk(dir).map((f) => slashed(relative(dir, f))).filter((f) => !generated.has(f) && !basename(f).startsWith('.')).sort()) {
    let data = readFileSync(join(dir, file));
    if (/\.mdx?$/.test(file)) data = data.toString().replace(/\r\n/g, '\n').replace(/^---\n[\s\S]*?\n---/, (head) => head.replace(/^draft:.*\n/m, ''));
    hash.update(`${file}\0${createHash('sha256').update(data).digest('hex')}\n`);
  }
  return `sha256:${hash.digest('hex')}`;
}

/** Why each finished post under `blog` can't be published. Empty means all are vetted. */
export function vetProblems(blog = content, vetting = records) {
  const out = [];
  const files = existsSync(blog) ? walk(blog).filter((f) => /\.mdx?$/.test(f)) : [];
  if (!files.length) return ['found no posts, which cannot be right.'];
  for (const file of files.sort()) {
    const id = idOf(dirname(file), blog);
    if (!/^[^/]+\/[^/]+\/index\.mdx?$/.test(slashed(relative(blog, file)))) {
      out.push(`${relative(blog, file)}: a post is <section>/<slug>/index.md(x); this file would slip past vetting.`);
      continue;
    }
    let draft;
    try {
      draft = parseFrontmatter(readFileSync(file, 'utf8')).frontmatter.draft === true;
    } catch (e) {
      out.push(`${id}: the front matter can't be read (${e.message}).`);
      continue;
    }
    if (!draft) {
      const why = recordProblem(dirname(file), id, join(vetting, `${id}.md`));
      if (why) out.push(`${id}: ${why} Run: npm run vet -- ${id}`);
    }
  }
  return out;
}

function recordProblem(dir, id, record) {
  if (!existsSync(record)) return 'no critique record.';
  let data, body;
  try {
    const text = readFileSync(record, 'utf8');
    data = parseFrontmatter(text).frontmatter;
    body = text.replace(/^---[\s\S]*?\n---/, '');
  } catch (e) {
    return `the critique record can't be read (${e.message}).`;
  }
  if (data.post !== id) return 'the critique record is for another post.';
  if (data.hash !== postHash(dir)) return 'the post changed after its critique: run the critique again.';
  if (data.detector !== 'clean') return 'the detector was not clean on the rendered page.';
  if (data.verdict !== 'pass') return `the verdict is "${data.verdict}", not "pass".`;
  if (body.includes(PLACEHOLDER) || !/^## Findings\s+\S/m.test(body)) return 'the critique findings are not written down.';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = vetProblems();
  for (const p of problems) console.error(p);
  console.log(problems.length ? `\nVetting: ${problems.length} post(s) not ready to publish.` : 'Vetting: every finished post has a passing critique of its current content.');
  process.exit(problems.length ? 1 : 0);
}
