#!/usr/bin/env node
// Opens the BUILT site (dist/) in Chromium and checks layout rules that only a browser can see
// (DESIGN.md §7): nothing scrolls sideways, the jump menu fits, and tap targets are big enough.
// Run `npm run build` first. Uses Playwright's Chromium; set CHROMIUM_PATH to use another one.
// The same result everywhere: nothing is fetched from the internet, the locale and time zone are fixed,
// and each page is measured only after its fonts have loaded.
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
// Every page in the sitemap, plus the 404 and the empty section pages it leaves out
export function sitePages() {
  const map = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  const listed = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  return [...new Set([...listed, '/system-design/', '/tech-escapades/', '/gaming/', '/life/', '/404.html'])];
}
const WIDTHS = [320, 390, 768, 1360, 1920, 2560, 3840];
// Extra passes, light theme only: what the plain run doesn't cover (DESIGN.md §10)
const PASSES = [
  ...[390, 768, 1360].map((width) => ({ name: 'motion on', width, context: { reducedMotion: 'no-preference' } })),
  ...[390, 1360].map((width) => ({ name: 'forced colours', width, context: { forcedColors: 'active' } })),
  // Half the window in CSS pixels, twice the pixels: what 200% zoom does to a 1280x720 screen
  { name: '200% zoom', width: 640, height: 360, context: { deviceScaleFactor: 2 } },
  { name: '2x screen', width: 390, context: { deviceScaleFactor: 2 } },
  { name: 'print', width: 768, media: 'print' },
];
const THEMES = ['light', 'dark'];
// Only these may scroll sideways on their own: code blocks, the terminal and the row of section chips on phones.
const MAY_SCROLL_X = '.code pre, .code, .term pre, .term-out, pre, .filters ul';
// The smallest tap target, in CSS pixels (DESIGN.md §7: 2.75rem, 44px).
const MIN_TAP = 44;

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
  // Wide screens get more margin, never bigger type: the root stays at the reader's size at every width (DESIGN.md §3)
  if (parseFloat(getComputedStyle(de).fontSize) !== 16) out.push(`root font size is ${getComputedStyle(de).fontSize}, not the reader's 16px: nothing may scale type with the window`);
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
    if (el.closest('p, .text li, td, figcaption, blockquote footer, .jump-list')) continue; // inline links in text are exempt (WCAG 2.5.8)
    if (r.width < MIN_TAP || r.height < MIN_TAP) out.push(`tap target ${Math.round(r.width)}x${Math.round(r.height)}: <${el.tagName.toLowerCase()} class="${el.className}"> "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}"`);
  }
  // A side stripe on a rounded, tinted box (DESIGN.md §9), as computed, so variables and shorthand count too
  const clear = (c) => c === 'transparent' || /[,/]\s*0\)$/.test(c);
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el);
    if (!el.getClientRects().length || ![s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomLeftRadius, s.borderBottomRightRadius].some((r) => parseFloat(r))) continue;
    if (clear(s.backgroundColor) && s.backgroundImage === 'none') continue;
    const width = (side) => (s[`border${side}Style`] === 'none' || clear(s[`border${side}Color`]) ? 0 : parseFloat(s[`border${side}Width`]));
    const rest = Math.max(width('Top'), width('Bottom'));
    const stripe = ['Left', 'Right'].some((side) => width(side) >= 2 && width(side) > rest && width(side) > width(side === 'Left' ? 'Right' : 'Left'))
      || /(^|\) |, )-?[1-9][\d.]*px 0px 0px 0px inset|inset -?[1-9][\d.]*px 0px 0px 0px/.test(s.boxShadow);
    if (stripe) out.push(`side stripe on a rounded, tinted box: <${el.tagName.toLowerCase()} class="${el.className}">`);
  }
  return out;
}

/** One context: every page at one width and theme, then (in the plain runs) the jump menu. */
async function run(browser, base, pages, { theme = 'light', width, height = 800, context = {}, media, name }, problems) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', colorScheme: theme, locale: 'en-IN', timezoneId: 'UTC', serviceWorkers: 'block', ...context });
  // Analytics and comments would make the result depend on the network
  await ctx.route((url) => url.origin !== base, (route) => route.abort());
  await ctx.addInitScript((t) => localStorage.setItem('pref-theme', t), theme);
  const page = await ctx.newPage();
  if (media) await page.emulateMedia({ media });
  const label = `@${width} ${theme}${name ? ` (${name})` : ''}`;
  for (const path of pages) {
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    // With motion on, measure once the entrances have finished
    if (context.reducedMotion === 'no-preference') await page.waitForTimeout(4000);
    // Nobody taps paper
    for (const p of await page.evaluate(inspect, { MAY_SCROLL_X, MIN_TAP: media === 'print' ? 0 : MIN_TAP })) problems.push(`${path} ${label}: ${p}`);
  }
  if (!name) await jumpMenu(page, base, width, label, problems);
  await ctx.close();
}

/** Open the jump menu, type nothing and then something long, and make sure nothing scrolls sideways. */
async function jumpMenu(page, base, width, label, problems) {
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  // The menu listens for "/" once its island has hydrated (Astro then drops the ssr attribute)
  await page.waitForFunction(() => !document.querySelector('astro-island[client="idle"][ssr]'));
  await page.evaluate(() => document.fonts.ready);
  await page.keyboard.press('/');
  const dlg = page.locator('dialog.jump[open]');
  if (!(await dlg.count())) return problems.push(`jump menu ${label}: did not open with "/"`);
  for (const q of ['', 'nokia', 'a-very-long-query-that-matches-nothing-at-all-in-the-list']) {
    await page.fill('#jq', q);
    const bad = await dlg.evaluate((d) => [d, ...d.querySelectorAll('*')].filter((el) => el.scrollWidth > el.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)).map((el) => el.className || el.tagName));
    if (bad.length) problems.push(`jump menu ${label} "${q}": scrolls sideways in ${bad.join(', ')}`);
    const box = await dlg.boundingBox();
    if (box && box.x + box.width > width + 1) problems.push(`jump menu ${label}: wider than the screen`);
  }
}

/** Press the light/dark switch over and over (double and triple clicks, quick clicks, Enter and Space): nothing may get selected and focus stays on the switch. Motion is on, because the view transition is what let the browser select the word under the pointer ("Work"). */
async function toggleSelection(browser, base, { theme, width }, problems) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: 'no-preference', colorScheme: theme, locale: 'en-IN', timezoneId: 'UTC', serviceWorkers: 'block' });
  await ctx.route((url) => url.origin !== base, (route) => route.abort());
  await ctx.addInitScript((t) => localStorage.setItem('pref-theme', t), theme);
  const page = await ctx.newPage();
  const label = `@${width} ${theme}`;
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
  const toggle = page.locator('#toggle');
  const seen = () => page.evaluate(() => ({ text: String(getSelection()), focus: document.activeElement?.id }));
  const check = async (how) => {
    const { text, focus } = await seen();
    if (text) problems.push(`theme switch ${label}: ${how} selected "${text.slice(0, 30)}"`);
    if (focus !== 'toggle') problems.push(`theme switch ${label}: after ${how}, focus is not on the switch`);
  };
  await toggle.click({ clickCount: 3 });
  await check('a triple click');
  const box = await toggle.boundingBox();
  for (let i = 0; i < 8; i++) await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
  await check('repeated double clicks');
  for (let i = 0; i < 6; i++) await toggle.click({ delay: 0 });
  await check('quick clicks');
  await toggle.focus();
  for (const key of ['Enter', 'Space']) {
    for (let i = 0; i < 6; i++) await page.keyboard.press(key);
    await check(`repeated ${key}`);
  }
  if (!(await page.evaluate(() => document.querySelector('#toggle').matches(':focus-visible')))) problems.push(`theme switch ${label}: no focus ring on the switch for the keyboard`);
  await ctx.close();
}

export async function checkBrowser({ pages = sitePages(), widths = WIDTHS, themes = THEMES, passes = PASSES } = {}) {
  const { base, close } = await serve(dist);
  const browser = await launch();
  const problems = [];
  try {
    const jobs = [...themes.flatMap((theme) => widths.map((width) => ({ theme, width }))), ...passes];
    // A few at a time: quicker than one by one, without starving any page
    await Promise.all(Array.from({ length: 4 }, async () => {
      for (let job; (job = jobs.shift());) await run(browser, base, pages, job, problems);
    }));
    for (const theme of themes) for (const width of [390, 1360]) await toggleSelection(browser, base, { theme, width }, problems);
  } finally {
    await browser.close();
    close();
  }
  return problems.sort();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!existsSync(dist)) { console.error('No dist/ yet. Run `npm run build` first.'); process.exit(1); }
  const problems = await checkBrowser();
  for (const p of problems) console.error(p);
  console.log(problems.length ? `\nBrowser: ${problems.length} problem(s).` : `Browser: ${sitePages().length} pages x ${WIDTHS.length} widths x ${THEMES.length} themes, plus ${PASSES.length} extra passes OK, jump menu OK, theme switch OK`);
  process.exit(problems.length ? 1 : 0);
}
