#!/usr/bin/env node
// Opens the BUILT site (dist/) in Chromium and checks layout rules that only a browser can see
// (DESIGN.md §7): nothing scrolls sideways, the jump menu fits, and tap targets are big enough.
// Run `npm run build` first. Uses Playwright's Chromium; set CHROMIUM_PATH to use another one.
// The same result everywhere: nothing is fetched from the internet, the locale and time zone are fixed,
// and each page is measured only after its fonts have loaded.
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const PAGES = ['/', '/blog/', '/tech-escapades/', '/gaming/', '/tech-escapades/nokia-to-android/', '/about/', '/work/', '/resume/', '/tags/', '/tags/android/', '/404.html'];
const WIDTHS = [320, 390, 768, 1360];
const THEMES = ['light', 'dark'];
// Only these may scroll sideways on their own: code blocks, the terminal and the row of section chips on phones.
const MAY_SCROLL_X = '.code pre, .code, .term pre, .term-out, pre, .filters ul';
// The smallest tap target, in CSS pixels (DESIGN.md §7: 2.75rem, 44px).
const MIN_TAP = 44;

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.json': 'application/json', '.ico': 'image/x-icon', '.webp': 'image/webp', '.jpg': 'image/jpeg' };

function serve() {
  const server = createServer((req, res) => {
    let p = join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
    if (!existsSync(p)) { res.writeHead(404, { 'content-type': 'text/html' }); return res.end(readFileSync(join(dist, '404.html'))); }
    res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' });
    res.end(readFileSync(p));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

async function launch() {
  const executablePath = process.env.CHROMIUM_PATH || undefined;
  try {
    return await chromium.launch({ executablePath });
  } catch (e) {
    // Sandboxed containers need --no-sandbox; try that before giving up.
    return chromium.launch({ executablePath, args: ['--no-sandbox'] });
  }
}

/** Runs in the page: everything that breaks the layout rules. */
function inspect({ MAY_SCROLL_X, MIN_TAP }) {
  const out = [];
  const de = document.documentElement;
  if (de.scrollWidth > de.clientWidth + 1) {
    const wide = [...document.body.querySelectorAll('*')].filter((el) => el.getBoundingClientRect().right > de.clientWidth + 1 && !el.closest(MAY_SCROLL_X) && getComputedStyle(el).position !== 'fixed');
    out.push(`page scrolls sideways (${de.scrollWidth} > ${de.clientWidth}); widest: ${wide.slice(0, 3).map((el) => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '')).join(', ')}`);
  }
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el);
    if (!/(auto|scroll)/.test(s.overflowX) || el.matches(MAY_SCROLL_X) || el.closest(MAY_SCROLL_X)) continue;
    if (el.scrollWidth > el.clientWidth + 1 && el.getClientRects().length) out.push(`<${el.tagName.toLowerCase()} class="${el.className}"> scrolls sideways`);
  }
  for (const el of document.querySelectorAll('a[href], button, [role="button"], summary, input, select')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') continue;
    if (el.closest('p, .text li, td, figcaption, .outline, .jump-list')) continue; // inline links in text are exempt (WCAG 2.5.8)
    if (r.width < MIN_TAP || r.height < MIN_TAP) out.push(`tap target ${Math.round(r.width)}x${Math.round(r.height)}: <${el.tagName.toLowerCase()} class="${el.className}"> "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}"`);
  }
  return out;
}

export async function checkBrowser({ pages = PAGES, widths = WIDTHS, themes = THEMES } = {}) {
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await launch();
  const problems = [];
  try {
    for (const theme of themes) for (const width of widths) {
      const ctx = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: 'reduce', colorScheme: theme, locale: 'en-IN', timezoneId: 'UTC', serviceWorkers: 'block' });
      // Analytics and comments would make the result depend on the network
      await ctx.route((url) => url.origin !== base, (route) => route.abort());
      await ctx.addInitScript((t) => localStorage.setItem('pref-theme', t), theme);
      const page = await ctx.newPage();
      for (const path of pages) {
        await page.goto(base + path, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        for (const p of await page.evaluate(inspect, { MAY_SCROLL_X, MIN_TAP })) problems.push(`${path} @${width} ${theme}: ${p}`);
      }
      // The jump menu: open it, type nothing and then something long, and make sure nothing scrolls sideways.
      await page.goto(base + '/', { waitUntil: 'networkidle' });
      // The menu listens for "/" once its island has hydrated (Astro then drops the ssr attribute)
      await page.waitForFunction(() => !document.querySelector('astro-island[client="idle"][ssr]'));
      await page.evaluate(() => document.fonts.ready);
      await page.keyboard.press('/');
      const dlg = page.locator('dialog.jump[open]');
      if (!(await dlg.count())) problems.push(`jump menu @${width} ${theme}: did not open with "/"`);
      else {
        for (const q of ['', 'nokia', 'a-very-long-query-that-matches-nothing-at-all-in-the-list']) {
          await page.fill('#jq', q);
          const bad = await dlg.evaluate((d) => [d, ...d.querySelectorAll('*')].filter((el) => el.scrollWidth > el.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)).map((el) => el.className || el.tagName));
          if (bad.length) problems.push(`jump menu @${width} ${theme} "${q}": scrolls sideways in ${bad.join(', ')}`);
          const box = await dlg.boundingBox();
          if (box && box.x + box.width > width + 1) problems.push(`jump menu @${width} ${theme}: wider than the screen`);
        }
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!existsSync(dist)) { console.error('No dist/ yet. Run `npm run build` first.'); process.exit(1); }
  const problems = await checkBrowser();
  for (const p of problems) console.error(p);
  console.log(problems.length ? `\nBrowser: ${problems.length} problem(s).` : `Browser: ${PAGES.length} pages x ${WIDTHS.length} widths x ${THEMES.length} themes OK, jump menu OK`);
  process.exit(problems.length ? 1 : 0);
}
