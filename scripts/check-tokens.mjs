#!/usr/bin/env node
// Every edition must define every token the first edition defines, so a new year's look can't forget one
// (DESIGN.md §1). The first edition is the folder with the earliest year.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const editions = fileURLToPath(new URL('../src/editions/', import.meta.url));

// The brand SVGs are coloured through these, so no edition may be without them (src/components/BrandSvg.astro)
const BRAND = ['--ring-ink', '--ring-dot', '--lockup-word', '--paint'];

/** Names of the custom properties an edition declares, in its tokens and fonts files. */
export function tokenNames(dir) {
  const css = ['tokens.css', 'fonts.css'].map((f) => join(dir, f)).filter(existsSync).map((f) => readFileSync(f, 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  return new Set([...css.matchAll(/(?<=[{;]\s*)--[\w-]+(?=\s*:)/g)].map((m) => m[0]));
}

export function checkTokens(root = editions) {
  const [first, ...rest] = readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  const want = new Set([...BRAND, ...tokenNames(join(root, first))]);
  return [first, ...rest].flatMap((name) => {
    const have = tokenNames(join(root, name));
    return [...want].filter((t) => !have.has(t)).map((t) => `src/editions/${name}: missing ${t}`);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = checkTokens();
  for (const p of problems) console.error(p);
  console.log(problems.length ? `\nTokens: ${problems.length} missing.` : 'Tokens: every edition is complete');
  process.exit(problems.length ? 1 : 0);
}
