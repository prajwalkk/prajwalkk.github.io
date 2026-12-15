// Draws a cover with the pinned Playwright: fonts and art from the repo, no network, 1200 by 630.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { coverHtml } from '../src/editions/2026-darshini/cover.mjs';
import { coverPicture, coverWords, edition, lockupFile, markFile, root } from './covers.mjs';

export const SIZE = { width: 1200, height: 630 };
// Grayscale, unhinted text on every machine, whatever the system prefers (the screenshot tests use the same)
export const launchOptions = {
  executablePath: process.env.CHROMIUM_PATH || undefined,
  env: { ...process.env, FONTCONFIG_FILE: join(root, 'tests/visual/fonts.conf') },
  args: ['--font-render-hinting=none', '--disable-font-subpixel-positioning', '--disable-lcd-antialiasing', '--force-color-profile=srgb'],
};

const styles = () => (readFileSync(join(edition, 'tokens.css'), 'utf8') + readFileSync(join(edition, 'fonts.css'), 'utf8'))
  .replace(/url\("\/fonts\/([\w.-]+)"\)/g, (_, f) => `url("data:font/woff2;base64,${readFileSync(join(root, 'public/fonts', f)).toString('base64')}")`);

export async function renderCover(browser, post) {
  const ctx = await browser.newContext({ viewport: SIZE, deviceScaleFactor: 1, colorScheme: 'light' });
  try {
    await ctx.route('**/*', (route) => (route.request().url().startsWith('data:') ? route.continue() : route.abort()));
    const page = await ctx.newPage();
    const lockup = readFileSync(lockupFile, 'utf8');
    const own = coverPicture(post);
    const picture = own && `data:${own.type};base64,${own.data.toString('base64')}`;
    const mark = own ? '' : readFileSync(markFile, 'utf8');
    await page.setContent(coverHtml({ ...coverWords(post), lockup, picture, mark, styles: styles() }), { waitUntil: 'load' });
    await page.evaluate(async () => {
      await Promise.all(['700 1em Unbounded', '600 1em Inter'].map((f) => document.fonts.load(f).then((faces) => { if (!faces.length) throw new Error(`font not loaded: ${f}`); })));
      await document.fonts.ready;
      // A picture that cannot be drawn must fail the cover, not leave a hole in it
      await Promise.all([...document.images].map((i) => i.decode()));
    });
    // Shrink the title until it fits its space without breaking a word
    const problem = await page.evaluate(() => {
      const words = document.querySelector('.words'), h1 = document.querySelector('h1');
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      let size = parseFloat(getComputedStyle(h1).fontSize) / rem;
      const tooBig = () => h1.scrollWidth > h1.clientWidth || words.scrollHeight > words.clientHeight;
      while (tooBig() && size > 2) h1.style.fontSize = `${(size -= 0.125)}rem`;
      if (tooBig()) return 'the title is too long for the cover';
      // The centre square, with a little room to spare
      const left = (innerWidth - innerHeight) / 2 + rem / 2, right = innerWidth - left;
      for (const el of document.querySelectorAll('.lockup svg, h1, p, .art > *')) {
        const box = el.getBoundingClientRect();
        if (box.left < left || box.right > right || box.top < 0 || box.bottom > innerHeight) return `${el.tagName} leaves the safe zone`;
      }
    });
    if (problem) throw new Error(`Cover for "${post.title}": ${problem}.`);
    return await sharp(await page.screenshot({ animations: 'disabled' })).png({ compressionLevel: 9 }).toBuffer();
  } finally {
    await ctx.close();
  }
}
