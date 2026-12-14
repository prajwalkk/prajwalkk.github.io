#!/usr/bin/env node
// Rebuilds the clean Vadey Loop lockups in src/assets/brand/lockups/ from the kit's own marks and wordmark,
// so a lockup can never carry another brand's mark (see src/assets/brand/README.md).
//   vadey-loop-horizontal(-light).svg = vadey-loop-compact(-light) + "vadey loop", laid out like prajwalkk-horizontal
//   vadey-loop-stacked(-light).svg    = vadey-loop-full(-light) + "vadey loop", laid out like vadey-loop-stacked-paint
// The wordmark outlines come from vadey-loop-stacked-paint.svg. Measuring needs a browser (Playwright).
//   node scripts/build-lockups.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const kit = fileURLToPath(new URL('../src/assets/brand/', import.meta.url));
const read = (f) => readFileSync(kit + f, 'utf8');
const n = (v) => +v.toFixed(2);
const paths = (svg) => [...svg.matchAll(/<path\b[^>]*\/>/g)].map((m) => m[0]);

// The wordmark: the group under the mark in the painted stacked lockup (same outlines in both colourways).
const wordmark = (svg) => svg.match(/<g transform="translate\([^)]*\)" fill="[^"]*">([\s\S]*?)<\/g>/)[1];
const WORD = wordmark(read('lockups/vadey-loop-stacked-paint.svg'));
const WORD_FILL = { dark: '#FBEDE2', light: '#2A120C' };

const browser = await chromium.launch();
const page = await browser.newPage();
async function bbox(inner) {
  await page.setContent(`<svg xmlns="http://www.w3.org/2000/svg">${inner}</svg>`);
  return page.evaluate(() => { const b = document.querySelector('svg').getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
}

const word = await bbox(WORD);
const PAD = 8; // the same breathing room as the prajwalkk lockups
const GAP = 42; // mark to wordmark, as in prajwalkk-horizontal

function svgDoc(viewBox, markT, mark, wordT, fill) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.map(n).join(' ')}" role="img" aria-label="Vadey Loop"><title>Vadey Loop</title>`
    + `<g transform="${markT}">${mark.join('')}</g><g transform="${wordT}" fill="${fill}">${WORD}</g></svg>\n`;
}

for (const [suffix, tone] of [['', 'dark'], ['-light', 'light']]) {
  // Horizontal: compact mark (the 24 to 64px rung), 1.3x the wordmark's height, centred on it
  const compact = paths(read(`vadey-loop/vadey-loop-compact${suffix}.svg`));
  const cb = await bbox(compact.join(''));
  const H = word.h * 1.3, s = H / cb.h, cy = word.y + word.h / 2;
  const mx = -cb.x * s, my = cy - H / 2 - cb.y * s;
  const tx = cb.w * s + GAP - word.x;
  const right = tx + word.x + word.w, top = cy - H / 2, bottom = top + H;
  writeFileSync(kit + `lockups/vadey-loop-horizontal${suffix}.svg`, svgDoc(
    [-PAD, top - PAD, right + 2 * PAD, H + 2 * PAD],
    `translate(${n(mx)} ${n(my)}) scale(${s.toFixed(4)})`, compact, `translate(${n(tx)} 0.00)`, WORD_FILL[tone]));

  // Stacked: the clean full mark in the painted lockup's place and size, so the two swap without a jump
  const full = paths(read(`vadey-loop/vadey-loop-full${suffix}.svg`));
  const fb = await bbox(full.join(''));
  const paintMark = { cx: (101.6 + 556.67) / 2, top: 6.32, h: 327.58 }; // measured from vadey-loop-stacked-paint
  const fs = paintMark.h / fb.h;
  const fx = paintMark.cx - (fb.x + fb.w / 2) * fs, fy = paintMark.top - fb.y * fs;
  writeFileSync(kit + `lockups/vadey-loop-stacked${suffix}.svg`, svgDoc(
    [-10, -10, 678.5, 496.0],
    `translate(${n(fx)} ${n(fy)}) scale(${fs.toFixed(4)})`, full, 'translate(0.00 450.00)', WORD_FILL[tone]));
}
await browser.close();
console.log('Vadey Loop lockups rebuilt in src/assets/brand/lockups/');
