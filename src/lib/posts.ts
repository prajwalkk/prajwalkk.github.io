import { getCollection, type CollectionEntry } from 'astro:content';
import { sectionOf, sections } from './site';

export type Post = CollectionEntry<'blog'>;

// Drafts and future-dated posts stay off the live site (a daily build publishes them on their date).
// The checks build with `--mode checks`, which includes scheduled posts, so they are checked before
// their date and the result doesn't depend on the day it runs.
const due = (p: Post) => import.meta.env.MODE === 'checks' || p.data.date.getTime() <= Date.now();
// `npm run vet` builds one post, draft or not, into dist-vet/ to have it critiqued
const live = (p: Post) => import.meta.env.DEV || p.id === process.env.VL_VET || (!p.data.draft && due(p));

export async function getPosts(section?: string) {
  const all = (await getCollection('blog', live)).sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id, 'en'));
  return section ? all.filter((p) => sectionSlug(p) === section) : all;
}

export const sectionSlug = (p: Post) => p.id.split('/')[0];
// Sections with at least one post. Empty ones stay reachable, but aren't offered in chips or the sitemap.
export async function getSections() {
  const used = new Set((await getPosts()).map(sectionSlug));
  return sections.filter((s) => used.has(s.slug));
}
export const section = (p: Post) => sectionOf(sectionSlug(p));
export const href = (p: Post) => `/${p.id}/`;
export const vtName = (p: Post) => `post-${p.id.replace(/[^a-z0-9-]/gi, '-')}`;

// Prose with code, links and component tags left out, at about 220 words a minute
export function minutes(p: Post) {
  const words = (p.body ?? '')
    .replace(/^import .*$/gm, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export const longDate = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export async function getTags() {
  const counts = new Map<string, number>();
  for (const p of await getPosts()) for (const t of p.data.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'en'));
}

// The plain Markdown copy of a post: imports and component tags taken out, pictures kept
export function markdownCopy(p: Post, url: string) {
  const lines = [`# ${p.data.title}`, '', `Date: ${isoDate(p.data.date)}`, `Source: ${url}`, `Status: ${p.data.status}`];
  if (p.data.audience) lines.push(`Written for: ${p.data.audience}`);
  if (p.data.tested?.length) lines.push('', 'Tested with:', ...p.data.tested.map((t) => `- ${t.name}: ${t.value}`));
  const body = (p.body ?? '').replace(/^import .*\n+/gm, '').replace(/^<\/?[A-Z]\w*[^>]*>\n*/gm, '').replace(/\]\(\.\//g, `](${url}`);
  return `${lines.join('\n')}\n\n${body.trim()}\n`;
}
