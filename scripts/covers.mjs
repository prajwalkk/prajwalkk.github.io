// What a post’s cover is made from, and whether the committed one still matches (DESIGN.md §7).
// No browser here, so the checks stay fast. scripts/make-cover.mjs does the drawing.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import { kitchen } from '../src/editions/2026-darshini/kitchen.mjs';
import { sections } from '../src/lib/site.ts';
import { curl } from '../src/plugins/curl.mjs';

export const root = fileURLToPath(new URL('..', import.meta.url));
export const content = join(root, 'src/content/blog');
export const edition = join(root, 'src/editions/2026-darshini');
export const lockupFile = join(root, 'src/assets/brand/lockups/vadey-loop-horizontal.svg');
export const markFile = join(root, 'src/assets/brand/vadey-loop/vadey-loop-paint.svg');
export const COVER = './cover.png';
const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.svg': 'image/svg+xml' };

/** A path with forward slashes, as in URLs and git, on Windows too. */
export const slashed = (path) => path.split(sep).join('/');
/** A post folder’s "<section>/<slug>". */
export const idOf = (dir, blog = content) => slashed(relative(blog, dir));

const sha = (data) => createHash('sha256').update(data).digest('hex');

/** Every post’s index file under a content folder. */
export function postFiles(dir = content) {
  return readdirSync(dir, { recursive: true }).map(slashed).filter((f) => /^[^/]+\/[^/]+\/index\.mdx?$/.test(f)).sort().map((f) => join(dir, f));
}

export function readPost(file) {
  const { frontmatter: d } = parseFrontmatter(readFileSync(file, 'utf8'));
  const dir = dirname(file);
  const coverImage = d.coverImage ? resolve(dir, String(d.coverImage)) : undefined;
  return { file, dir, section: basename(dirname(dir)), title: String(d.title ?? ''), draft: d.draft === true, cover: d.cover, coverImage };
}

/** The words on a cover: exactly the title as the site shows it, and the section’s two names. */
export function coverWords({ title, section }) {
  const plain = sections.find((s) => s.slug === section)?.title;
  if (!plain) throw new Error(`Unknown section "${section}"`);
  if (!title.trim()) throw new Error('A cover needs a title.');
  return { title: curl(title), section: plain, kitchen: kitchen[section].name };
}

/** The post’s own picture for its cover (`coverImage`), from its folder; nothing if it has none. */
export function coverPicture({ dir, coverImage }) {
  if (!coverImage) return;
  const inside = dir ? relative(dir, coverImage) : '';
  if (inside.startsWith('..') || isAbsolute(inside)) throw new Error('coverImage must be a picture in the post’s own folder');
  const type = TYPES[extname(coverImage).toLowerCase()];
  if (!type) throw new Error(`coverImage must be one of ${Object.keys(TYPES).join(', ')}`);
  if (!existsSync(coverImage)) throw new Error(`coverImage ${basename(coverImage)} is missing`);
  return { type, data: readFileSync(coverImage) };
}

// Everything that changes the picture: the words, the post’s picture (or the mark), the template, the colours, the fonts and the lockup
export function inputHash(post) {
  const files = ['cover.mjs', 'tokens.css', 'fonts.css'].map((f) => join(edition, f)).concat(lockupFile);
  const art = coverPicture(post)?.data ?? readFileSync(markFile);
  return sha(JSON.stringify([coverWords(post), sha(art), ...files.map((f) => readFileSync(f, 'utf8'))]));
}

export const stampOf = (post, png) => ({ title: coverWords(post).title, inputs: inputHash(post), png: sha(png) });

/** May the generator write over this post’s cover.png? Only if it made it, or git can give it back. */
export function canReplace(post) {
  const png = join(post.dir, 'cover.png'), stamp = join(post.dir, 'cover.json');
  if (!existsSync(png)) return true;
  if (existsSync(stamp) && JSON.parse(readFileSync(stamp, 'utf8')).png === sha(readFileSync(png))) return true;
  try {
    execFileSync('git', ['ls-files', '--error-unmatch', png], { cwd: root, stdio: 'ignore' });
    execFileSync('git', ['diff', '--quiet', 'HEAD', '--', png], { cwd: root, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/** Why a post’s generated cover is out of date, or undefined. Other pictures (a photo, say) are left alone. */
export function coverProblem(post) {
  if (post.cover !== COVER) return;
  const png = join(post.dir, 'cover.png'), stamp = join(post.dir, 'cover.json');
  if (!existsSync(png)) return 'cover.png is missing';
  if (!existsSync(stamp)) return 'cover.png has no cover.json, so it was not generated from the post';
  const was = JSON.parse(readFileSync(stamp, 'utf8'));
  let now;
  try {
    now = stampOf(post, readFileSync(png));
  } catch (e) {
    return e.message;
  }
  if (was.title !== now.title) return `the cover says "${was.title}" but the title is "${now.title}"`;
  if (was.inputs !== now.inputs) return 'the picture, section, template, colours, fonts or brand files changed since it was made';
  if (was.png !== now.png) return 'cover.png was changed by hand';
}

/** Stale covers among finished posts (drafts stay on this PC and are not committed). */
export function staleCovers(dir = content) {
  return postFiles(dir).map(readPost).filter((p) => !p.draft).flatMap((p) => {
    const why = coverProblem(p);
    const id = idOf(p.dir, dir);
    return why ? [`${id}: ${why}. Run: npm run cover -- ${id}`] : [];
  });
}
