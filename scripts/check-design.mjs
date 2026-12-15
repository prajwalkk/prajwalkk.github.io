#!/usr/bin/env node
// Source checks for the design rules in DESIGN.md. Fast: no build needed.
//   node scripts/check-design.mjs            every file
//   node scripts/check-design.mjs --staged   files staged for commit (git pre-commit hook)
//   node scripts/check-design.mjs --hook     one file named in a Claude Code hook's JSON on stdin
//   node scripts/check-design.mjs FILE...    just these files
// Exit 1 (or 2 in --hook mode, so Claude sees the message) when a rule is broken.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { americanisms, asciiDiagrams, badBreakpoints, badFontSizes, badFonts, contrastFailures, emails, isCoolGrey, monetisation, parseTokens, pxUnits, rawColours, rawValues, sideStripes } from './design-rules.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const rel = (f) => relative(root, f).split(sep).join('/');
const read = (f) => readFileSync(join(root, f), 'utf8');

// Where colours may be written as hex: the edition (that is where tokens live) and the brand kit.
const COLOUR_HOMES = [/^src\/editions\//, /^src\/assets\/brand\//];
// Files that map the brand kit's fixed colours to tokens, so they have to name them
const COLOUR_MAPPERS = new Set(['src/components/BrandSvg.astro']);
// Only these may reach into the brand kit
const stripComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const BRAND_READERS = new Set(['src/lib/brand.ts', 'src/integrations/brand-files.mjs', 'src/layouts/Base.astro']);
// public/ holds only these; every logo and icon comes from src/assets/brand/
const PUBLIC_ALLOWED = [/^public\/fonts\/[\w.-]+\.(woff2|txt)$/, /^public\/sw\.js$/, /^public\/[0-9a-f]{32}\.txt$/];
const CODE = /\.(css|astro|vue|ts|mjs|js)$/;
// The component styles that must read tokens only
const SYSTEM = /^src\/(styles\/.*\.css|(components|pages|layouts)\/.*\.(astro|vue))$/;
const PROSE = /^src\/content\/.*\.mdx?$/;

export function checkFile(f) {
  const problems = [];
  const say = (line, msg) => problems.push(`${f}${line ? `:${line}` : ''}  ${msg}`);
  if (f.startsWith('public/')) {
    if (!PUBLIC_ALLOWED.some((r) => r.test(f))) say(0, 'public/ is only for fonts, sw.js and the IndexNow key. Logos, icons and share cards live in src/assets/brand/ (DESIGN.md §5).');
    return problems;
  }
  if (/^src\/assets\/brand\/lockups\/.*\.svg$/.test(f) && existsSync(join(root, f))) {
    for (const m of lockupProblems(f)) say(0, m);
    return problems;
  }
  if (!existsSync(join(root, f)) || f.startsWith('src/assets/brand/')) return problems;
  const text = read(f);

  if (CODE.test(f) && f.startsWith('src/')) {
    if (!COLOUR_HOMES.some((r) => r.test(f)) && !COLOUR_MAPPERS.has(f)) {
      for (const c of rawColours(text)) say(c.line, `raw colour ${c.value}: use an edition token, var(--name) (DESIGN.md §2). Neutral black/white with alpha is fine.`);
    }
    for (const c of rawColours(text)) if (c.value.startsWith('#') && isCoolGrey(c.value)) say(c.line, `${c.value} is a cool grey. No cool greys anywhere (DESIGN.md §2).`);
    if (/\.(css|astro|vue)$/.test(f)) {
      const css = f.endsWith('.css') ? text : [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>|style="([^"]*)"|style=\{`([^`]*)`\}/g)].map((m) => m[1] ?? m[2] ?? m[3]).join('\n');
      for (const p of pxUnits(css)) say(0, `${p.value} in CSS: use rem, em, %, ch or vw (DESIGN.md §7).`);
      for (const s of sideStripes(css)) say(0, `${s.value}: a side stripe on a rounded, tinted box. Use rules or the painted notice (DESIGN.md §7, Callouts).`);
      for (const b of badFonts(css)) say(b.line, `font "${b.value}": only Unbounded, Inter, JetBrains Mono, and Anek for Kannada (DESIGN.md §3).`);
      if (SYSTEM.test(f)) {
        for (const v of rawValues(css)) say(v.line, `${v.value}: use a token from the edition, not a raw value or a palette name (DESIGN.md §3).`);
        for (const v of badFontSizes(css)) say(v.line, `${v.value}: a font size is var(--text-*) or inherit; change the token's value instead (DESIGN.md §3).`);
        for (const v of badBreakpoints(css)) say(v.line, `breakpoint ${v.value}: use one of the listed widths (DESIGN.md §7).`);
      }
    }
    if (/assets\/brand\//.test(stripComments(text)) && !BRAND_READERS.has(f)) say(0, 'read brand files through src/lib/brand.ts (<BrandSvg>), not directly (DESIGN.md §5).');
  }
  // The rules and their tests name the things they forbid, so they are not checked for them.
  const RULE_FILES = /^(scripts|tests)\//;
  if ((CODE.test(f) || PROSE.test(f) || f === 'DESIGN.md') && !RULE_FILES.test(f)) {
    for (const e of emails(text)) if (!/noreply@anthropic\.com/.test(e)) say(0, `email address "${e}": no email anywhere on the site (DESIGN.md §8).`);
    if (f !== 'DESIGN.md') for (const m of monetisation(text)) say(0, `"${m}": no ads, affiliate links, sponsorships or tip jars (DESIGN.md §8).`);
  }
  if (PROSE.test(f)) {
    for (const d of asciiDiagrams(text)) say(d.line, 'a diagram typed as text: use <Flow> (DESIGN.md §7, Diagrams).');
    const allow = new Set(existsSync(join(root, '.spelling-allow')) ? read('.spelling-allow').split(/\s+/).filter(Boolean).map((w) => w.toLowerCase()) : []);
    const prose = text.replace(/^---[\s\S]*?---/, (m) => m.replace(/^(tags|cover|coverAlt):.*$/gm, '')).replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '').replace(/\]\([^)]*\)/g, ']').replace(/https?:\/\/\S+/g, '').replace(/^import .*$/gm, '');
    for (const a of americanisms(prose, allow)) say(prose.slice(0, a.index).split('\n').length, `"${a.word}": British spelling is "${a.british}" (DESIGN.md §8). Quotes and names can go in .spelling-allow.`);
  }
  if (/^src\/editions\/[^/]+\/tokens\.css$/.test(f)) {
    for (const c of contrastFailures(parseTokens(text))) say(0, c.missing ? `token --${c.fg} or --${c.bg} is missing (${c.theme}); the contrast check needs it.` : `--${c.fg} on --${c.bg} is ${c.ratio}:1 in ${c.theme}; needs ${c.min}:1 (WCAG AA, DESIGN.md §2).`);
  }
  return problems;
}

// Lockups must carry their own brand's mark and wordmark (src/assets/brand/README.md, DESIGN.md §5).
// The mark is the first group's paths: they must be the exact outlines of a mark in that brand's folder, in the same
// colourway. The wordmark must be the exact outlines used by the brand's reference lockup.
const BRANDS = {
  prajwalkk: { name: 'prajwalkk', marks: 'prajwalkk', ref: 'prajwalkk-stacked.svg' },
  'vadey-loop': { name: 'Vadey Loop', marks: 'vadey-loop', ref: 'vadey-loop-stacked-paint.svg', not: /^vadey-loop-tiny/ },
};
const svgPaths = (svg) => [...svg.matchAll(/ d="([^"]*)"/g)].map((m) => m[1]);
const svgGroups = (svg) => [...svg.matchAll(/<g\b[^>]*>([\s\S]*?)<\/g>/g)].map((m) => svgPaths(m[1]));
export function lockupProblems(f) {
  const file = f.split('/').pop();
  const key = Object.keys(BRANDS).find((k) => file.startsWith(`${k}-`));
  if (!key) return [`unknown lockup "${file}": name it prajwalkk-* or vadey-loop-* (src/assets/brand/README.md).`];
  const b = BRANDS[key], svg = read(f), out = [];
  if (!svg.includes(`<title>${b.name}</title>`) || !svg.includes(`aria-label="${b.name}"`)) out.push(`title and aria-label must be "${b.name}".`);
  const [mark = [], word = []] = svgGroups(svg);
  const tone = /-light\.svg$/.test(file) ? /-light\.svg$/ : /(?<!-light)\.svg$/;
  const dir = `src/assets/brand/${b.marks}`;
  const own = new Set(readdirSync(join(root, dir)).filter((n) => tone.test(n) && !(b.not && b.not.test(n))).flatMap((n) => svgPaths(read(`${dir}/${n}`))));
  if (!mark.length || !mark.every((d) => own.has(d))) out.push(`the mark is not one of ${dir}/ (${/-light/.test(file) ? '-light' : 'default'} colourway). A ${b.name} lockup must use its own mark: rebuild it (npm run brand:lockups) or copy the mark's outlines exactly.`);
  const refWord = svgGroups(read(`src/assets/brand/lockups/${b.ref}`))[1] ?? [];
  if (word.join('|') !== refWord.join('|')) out.push(`the wordmark differs from ${b.ref}'s "${b.name}" outlines.`);
  return out;
}

const walk = (dir) => readdirSync(join(root, dir)).flatMap((n) => {
  const p = `${dir}/${n}`;
  return statSync(join(root, p)).isDirectory() ? walk(p) : [p];
});
export const allFiles = () => ['DESIGN.md', ...walk('src'), ...walk('public')];

export function checkAll(files = allFiles()) {
  return files.flatMap(checkFile);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const hook = args.includes('--hook');
  let files;
  if (hook) {
    let input = {};
    try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch {}
    const p = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
    if (!p) process.exit(0);
    files = [rel(resolve(p))];
    if (files[0].startsWith('..')) process.exit(0);
  } else if (args.includes('--staged')) {
    files = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
  } else if (args.length) files = args.map((a) => rel(resolve(a)));
  const problems = checkAll(files);
  if (problems.length) {
    console.error(`Design rules broken (see DESIGN.md):\n${problems.map((p) => `  ${p}`).join('\n')}`);
    process.exit(hook ? 2 : 1);
  }
  if (!hook) console.log(`Design rules: ${files ? files.length : 'all'} file(s) OK`);
}
