#!/usr/bin/env node
// Checks the BUILT site in dist/ (run `npm run build` first). DESIGN.md §7 and §8.
// What a reader sees: British spelling, no email or mailto, no ads, one h1, a page language,
// alt text on images, and a name on every button and link.
//   node scripts/check-site.mjs          check every page in dist/
//   node scripts/check-site.mjs a.html   check some pages
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { americanisms, emails, monetisation } from './design-rules.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');

export function htmlFiles(dir = dist) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...htmlFiles(p));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

/** Text a reader sees: no script, style, code, pre, svg or tags. */
export function visibleText(html) {
  return html
    .replace(/<(script|style|code|pre|svg|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\s+/g, ' ');
}

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))?.slice(2).find((v) => v !== undefined);

// public/fonts/anek-kannada.woff2 holds only these letters. To add one, subset the full font again (DESIGN.md §3).
const KANNADA = new Set('ವಡೆ');

/** Problems in one page's HTML. Pure, so the tests can call it. */
export function checkHtml(html, allow = new Set()) {
  const problems = [];
  const say = (msg) => problems.push(msg);

  if (!/<html[^>]*\slang="en-IN"/i.test(html)) say('<html> needs lang="en-IN".');
  const h1 = (html.match(/<h1\b/gi) || []).length;
  if (h1 !== 1) say(`${h1} <h1> elements; every page needs exactly one.`);

  for (const m of html.matchAll(/<img\b[^>]*>/gi)) if (attr(m[0], 'alt') === undefined) say(`image with no alt: ${m[0].slice(0, 80)}`);

  for (const m of html.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
    const [, tag, attrs, inner] = m;
    const named = attr(attrs, 'aria-label') || attr(attrs, 'aria-labelledby') || attr(attrs, 'title') ||
      visibleText(inner).trim() || /<img\b[^>]*\salt="[^"]+"/i.test(inner) || /<svg\b[^>]*aria-label="[^"]+"/i.test(inner) || /<title>[^<]+<\/title>/i.test(inner);
    if (!named) say(`<${tag}> with no name: ${m[0].slice(0, 100)}`);
  }

  if (/href="mailto:/i.test(html)) say('mailto: link. No email anywhere on the site (DESIGN.md §8).');
  for (const e of emails(html)) say(`email address "${e}" (DESIGN.md §8).`);

  const text = visibleText(html);
  const missing = [...new Set(text.match(/[\u0C80-\u0CF3]/g))].filter((c) => !KANNADA.has(c));
  if (missing.length) say(`Kannada letter(s) ${missing.join(' ')} are not in the subsetted font (DESIGN.md §3).`);
  for (const m of monetisation(text)) say(`"${m}": no ads, affiliate links, sponsorships or tip jars (DESIGN.md §8).`);
  for (const a of americanisms(text, allow)) say(`"${a.word}": British spelling is "${a.british}" (DESIGN.md §8).`);
  return problems;
}

export function checkSite(files = existsSync(dist) ? htmlFiles() : []) {
  const allowFile = join(root, '.spelling-allow');
  const allow = new Set(existsSync(allowFile) ? readFileSync(allowFile, 'utf8').split(/\s+/).filter(Boolean).map((w) => w.toLowerCase()) : []);
  const out = [];
  for (const f of files) {
    const html = readFileSync(f, 'utf8');
    if (/http-equiv="refresh"/i.test(html)) continue; // redirect stubs
    for (const p of checkHtml(html, allow)) out.push(`${relative(root, f)}  ${p}`);
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!existsSync(dist)) {
    console.error('No dist/ yet. Run `npm run build` first.');
    process.exit(1);
  }
  const args = process.argv.slice(2);
  const files = args.length ? args.map((a) => join(root, a)) : htmlFiles();
  const problems = checkSite(files);
  for (const p of problems) console.error(p);
  console.log(problems.length ? `\nBuilt site: ${problems.length} problem(s) in ${files.length} page(s).` : `Built site: ${files.length} page(s) OK`);
  process.exit(problems.length ? 1 : 0);
}
