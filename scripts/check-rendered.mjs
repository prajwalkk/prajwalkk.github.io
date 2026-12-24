#!/usr/bin/env node
// Impeccable on the pages as a browser draws them (DESIGN.md §10): every page check:browser covers and
// every finished post, at phone and desktop widths, light and dark. A source scan can't see a tell that
// comes from a shared stylesheet. Run `npm run build:checks` first.
// Fails closed: no pages, a missing post page, a page that isn't served, a detector that errors or
// scans nothing, or one that misses the planted canary all exit 1.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { sitePages } from './check-browser.mjs';
import { content, idOf, postFiles, readPost, root } from './covers.mjs';
import { impeccable } from './run.mjs';
import { serve } from './serve.mjs';

export const VIEWPORTS = ['390x844', '1360x900'];
export const THEMES = ['light', 'dark'];
// Windows can't start chromium-still.sh, so there the pages themselves are served with motion off
const WINDOWS = process.platform === 'win32';
// A page with a tell the detector must find. If it doesn't, the element rules aren't running.
const CANARY = '<!DOCTYPE html><html lang="en-IN"><head><title>Canary</title><style>div{margin:2rem;padding:1rem;width:20rem;border-radius:.5rem;background:#f4e4d8;border-left:.25rem solid #b8610e}</style></head><body><h1>Canary</h1><div><p>A planted side stripe.</p></div></body></html>';

/** Runs `impeccable detect` on some URLs. Returns { status, stdout, stderr }. */
function detect(urls, viewport) {
  return new Promise((done) => {
    const real = process.env.CHROMIUM_PATH || chromium.executablePath();
    const env = { ...process.env, REAL_CHROMIUM: real, IMPECCABLE_BROWSER: WINDOWS ? real : join(root, 'scripts/chromium-still.sh') };
    const child = spawn(process.execPath, [impeccable, 'detect', '--json', '--no-advisory', '--viewport', viewport, ...urls], { cwd: root, env, timeout: 600_000 });
    let stdout = '', stderr = '';
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', (e) => done({ status: null, stdout, stderr: e.message }));
    child.on('close', (status) => done({ status, stdout, stderr }));
  });
}

/** What a detector run means. Only a completed scan is believed: exit 0 and clean, or exit 2 with findings. */
export function judge({ status, stdout, stderr }) {
  let findings;
  try {
    findings = JSON.parse(stdout);
  } catch {}
  if (!Array.isArray(findings) || !((status === 0 && !findings.length) || (status === 2 && findings.length))) {
    return { error: `the detector did not finish a scan (exit ${status}): ${(stderr || stdout).trim().slice(0, 500) || 'no output'}`, findings: [] };
  }
  return { findings };
}

/** Scans these paths of a built site. Returns a list of problems; empty means every page was scanned and clean. */
export async function scanRendered(dir, paths) {
  if (!paths.length) return ['no pages to scan.'];
  const server = await serve(dir, { '/__canary.html': CANARY }, { still: WINDOWS });
  try {
    const problems = [];
    for (const path of paths) {
      const res = await fetch(server.base + path);
      const html = await res.text();
      if (res.status !== 200) problems.push(`${path}: HTTP ${res.status}, so it could not be scanned.`);
      else if (!/<h1\b/i.test(html)) problems.push(`${path}: served without a heading, so it is not a real page.`);
    }
    if (problems.length) return problems;
    const canary = judge(await detect([`${server.base}/__canary.html`], VIEWPORTS[1]));
    if (canary.error) return [canary.error];
    if (!canary.findings.some((f) => f.antipattern === 'side-tab')) return ['the detector missed a planted side stripe, so its rendered-page rules are not working.'];
    const runs = VIEWPORTS.flatMap((viewport) => THEMES.map((theme) => ({ viewport, theme })));
    await Promise.all(runs.map(async ({ viewport, theme }) => {
      const { error, findings } = judge(await detect(paths.map((p) => `${server.base}${p}?theme=${theme}`), viewport));
      if (error) problems.push(`@${viewport} ${theme}: ${error}`);
      for (const f of findings) problems.push(`${new URL(f.file).pathname} @${viewport} ${theme}: ${f.antipattern} on ${f.selector ?? 'the page'} (${f.snippet})`);
    }));
    return problems.sort();
  } finally {
    server.close();
  }
}

/** Every page to scan: the site's pages plus every finished post, which must be in the build. */
export function renderedPages(dir) {
  if (!existsSync(join(dir, 'sitemap.xml'))) throw new Error(`${relative(root, dir)}/ has no sitemap.xml. Run: npm run build:checks`);
  const posts = postFiles(content).map(readPost).filter((p) => !p.draft).map((p) => idOf(p.dir));
  if (!posts.length) throw new Error('found no finished posts, which cannot be right.');
  const missing = posts.filter((id) => !existsSync(join(dir, id, 'index.html')));
  if (missing.length) throw new Error(`post page(s) missing from ${relative(root, dir)}/: ${missing.join(', ')}. Run: npm run build:checks`);
  return [...new Set([...sitePages(), ...posts.map((id) => `/${id}/`)])];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dist = join(root, 'dist');
  let problems, pages = [];
  try {
    pages = renderedPages(dist);
    problems = await scanRendered(dist, pages);
  } catch (e) {
    problems = [e.message];
  }
  for (const p of problems) console.error(p);
  console.log(problems.length ? `\nRendered pages: ${problems.length} problem(s).` : `Rendered pages: ${pages.length} pages x ${VIEWPORTS.length} widths x ${THEMES.length} themes OK`);
  process.exit(problems.length ? 1 : 0);
}
