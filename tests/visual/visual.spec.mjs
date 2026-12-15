// Screenshots of every kind of page, compared with the approved set (DESIGN.md §10).
//   npm run check:visual     build the fixture site and compare
//   npm run visual:approve   after an intended change to the look: save the new pictures, look at them, commit them
// The same result on any machine: made-up content (content/), no network, reduced motion, fixed locale,
// time zone and font rendering, and the copyright year pinned.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pixelmatch from 'pixelmatch';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { launchOptions, renderCover } from '../../scripts/cover-render.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const here = fileURLToPath(new URL('.', import.meta.url));
const dist = join(root, 'dist-visual');
const approved = join(here, 'approved'), diff = join(here, 'diff');
const approve = process.argv.includes('--approve');
const PAGES = ['/', '/blog/', '/tech-escapades/fixture-post/', '/tech-escapades/', '/system-design/', '/gaming/', '/life/', '/tags/', '/tags/one/', '/work/', '/resume/', '/about/', '/404.html'];
const WIDTHS = [390, 768, 1440, 1920, 2560, 3840];
const THEMES = ['light', 'dark'];
const TOLERANCE = 0.001; // share of pixels that may differ

execFileSync('npx', ['--no-install', 'astro', 'build'], { cwd: root, env: { ...process.env, VL_CONTENT: './tests/visual/content' }, stdio: ['ignore', 'ignore', 'inherit'] });

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  let p = join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  if (!existsSync(p)) p = join(dist, '404.html');
  res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' });
  res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch(launchOptions);

// The cover template: without and with the post’s picture (tall and wide), and a title as long as they get (with an apostrophe to curl)
const fixture = (name) => join(here, 'content/blog/tech-escapades/fixture-post', `${name}.png`);
const LONG = "The one in twenty: a fixture's very long title, to prove that long titles wrap and never get cut";
const COVERS = {
  'cover-short': { section: 'gaming', title: 'A fixture post' },
  'cover-image': { section: 'life', title: 'A fixture post with a tall picture', coverImage: fixture('tall') },
  'cover-long': { section: 'tech-escapades', title: LONG },
  'cover-long-image': { section: 'tech-escapades', title: LONG, coverImage: fixture('wide') },
};

// Wide screenshots are saved smaller: the layout still shows, and the files stay light
const shrink = (png, width) => sharp(png).resize({ width: width > 768 ? width / 2 : width }).png({ palette: true, compressionLevel: 9 }).toBuffer();
const raw = (png) => sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

async function compare(name, png) {
  const file = join(approved, name);
  if (approve) return writeFileSync(file, png);
  if (!existsSync(file)) return `${name}: no approved picture`;
  const [a, b] = await Promise.all([raw(readFileSync(file)), raw(png)]);
  let problem, marks;
  if (a.info.width !== b.info.width || a.info.height !== b.info.height) problem = `size ${b.info.width}x${b.info.height}, approved ${a.info.width}x${a.info.height}`;
  else {
    marks = Buffer.alloc(a.data.length);
    const n = pixelmatch(a.data, b.data, marks, a.info.width, a.info.height, { threshold: 0.1 });
    if (n > a.info.width * a.info.height * TOLERANCE) problem = `${n} pixels differ`;
  }
  if (!problem) return;
  writeFileSync(join(diff, name), png);
  if (marks) await sharp(marks, { raw: { width: a.info.width, height: a.info.height, channels: 4 } }).png().toFile(join(diff, name.replace('.png', '.diff.png')));
  return `${name}: ${problem}`;
}

rmSync(diff, { recursive: true, force: true });
mkdirSync(diff, { recursive: true });
if (approve) rmSync(approved, { recursive: true, force: true });
mkdirSync(approved, { recursive: true });

const problems = [];
try {
  for (const [name, post] of Object.entries(COVERS)) {
    const problem = await compare(`${name}.png`, await renderCover(browser, post));
    if (problem) problems.push(problem);
  }
  const jobs = THEMES.flatMap((theme) => WIDTHS.map((width) => ({ theme, width })));
  // A few at a time: quicker than one by one, without starving any page
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let job; (job = jobs.shift());) {
      const { theme, width } = job;
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', colorScheme: theme, locale: 'en-IN', timezoneId: 'UTC', serviceWorkers: 'block' });
      await ctx.route((url) => url.origin !== base, (route) => route.abort());
      await ctx.addInitScript((t) => localStorage.setItem('pref-theme', t), theme);
      const page = await ctx.newPage();
      for (const path of PAGES) {
        await page.goto(base + path, { waitUntil: 'networkidle' });
        await page.waitForFunction(() => !document.querySelector('astro-island[client="idle"][ssr]'));
        await page.evaluate(async () => {
          for (const img of document.images) img.loading = 'eager';
          await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
          await document.fonts.ready;
          const year = document.querySelector('.floor p span')?.firstChild;
          if (year) year.textContent = year.textContent.replace(/\d{4}/, '2026');
        });
        const png = await page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
        const slug = path === '/' ? 'home' : path.replace(/^\/|\/$|\.html$/g, '').replaceAll('/', '-');
        const problem = await compare(`${slug}-${width}-${theme}.png`, await shrink(png, width));
        if (problem) problems.push(problem);
      }
      await ctx.close();
    }
  }));
} finally {
  await browser.close();
  server.close();
}

for (const p of problems.sort()) console.error(p);
const count = PAGES.length * WIDTHS.length * THEMES.length + Object.keys(COVERS).length;
if (approve) console.log(`Visual: ${count} pictures approved in tests/visual/approved/. Look at them before you commit.`);
else console.log(problems.length ? `\nVisual: ${problems.length} picture(s) changed; see tests/visual/diff/. If the change is meant, run: npm run visual:approve` : `Visual: ${count} pictures OK`);
process.exit(problems.length ? 1 : 0);
