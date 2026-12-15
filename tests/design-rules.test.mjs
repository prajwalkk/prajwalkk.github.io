// Unit tests for the rules in scripts/design-rules.mjs (DESIGN.md is the spec).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkTokens } from '../scripts/check-tokens.mjs';
import { americanisms, asciiDiagrams, badBreakpoints, badFontSizes, badFonts, contrast, contrastFailures, emails, isCoolGrey, monetisation, parseTokens, pxUnits, rawColours, rawValues, sideStripes } from '../scripts/design-rules.mjs';

test('raw colours are found, neutral black/white with alpha is allowed', () => {
  assert.deepEqual(rawColours('a{color:#8A1C0C}').map((c) => c.value), ['#8A1C0C']);
  assert.equal(rawColours('a{color:rgb(10 20 30)}').length, 1);
  assert.equal(rawColours('a{box-shadow:0 0 0 rgba(0,0,0,.2)}').length, 0);
  assert.equal(rawColours('a{color:var(--accent)}').length, 0);
});

test('px units are found, but not in comments or 0px', () => {
  assert.equal(pxUnits('a{margin:12px}').length, 1);
  assert.equal(pxUnits('/* 12px */ a{margin:1rem}').length, 0);
});

test('cool greys are caught, warm ones are not', () => {
  assert.equal(isCoolGrey('#A9ADBF'), true); // the old code label grey
  assert.equal(isCoolGrey('#94A3B8'), true);
  assert.equal(isCoolGrey('#A08A82'), false);
  assert.equal(isCoolGrey('#8A1C0C'), false);
});

test('contrast matches WCAG', () => {
  assert.equal(Math.round(contrast('#000000', '#FFFFFF')), 21);
  assert.equal(contrast('#777777', '#FFFFFF') < 4.5, true);
});

test('the 2026 edition meets every contrast pair in both themes', () => {
  const tokens = parseTokens(readFileSync(new URL('../src/editions/2026-darshini/tokens.css', import.meta.url), 'utf8'));
  assert.deepEqual(contrastFailures(tokens), []);
});

test('only the three fonts, plus Anek for Kannada', () => {
  assert.equal(badFonts('a{font-family:Inter, sans-serif}').length, 0);
  assert.equal(badFonts('a{font-family:"JetBrains Mono", monospace}').length, 0);
  assert.deepEqual(badFonts('a{font-family:Roboto}').map((b) => b.value), ['Roboto']);
  assert.equal(badFonts('a{font-family:"Atkinson Hyperlegible"}').length >= 1, true);
});

test('American spellings are flagged with the British form', () => {
  assert.deepEqual(americanisms('My favorite color is gray').map((a) => a.british), ['favourite', 'colour', 'grey']);
  assert.equal(americanisms('my favourite colour').length, 0);
  assert.equal(americanisms('a computer program').length, 0);
  assert.equal(americanisms('favorite', new Set(['favorite'])).length, 0);
});

test('no email or mailto anywhere', () => {
  assert.equal(emails('write to me@example.com').length, 1);
  assert.equal(emails('<a href="mailto:x">').length, 1);
  assert.equal(emails('logo@2x.png').length, 0);
});

test('no ads, affiliate links or tip jars', () => {
  assert.equal(monetisation('<script src="https://pagead2.googlesyndication.com"></script>').length, 1);
  assert.equal(monetisation('https://amzn.to/abc').length, 1);
  assert.equal(monetisation('buy me a coffee').length, 1);
  assert.equal(monetisation('I bought a coffee').length, 0);
});

test('component styles read tokens: raw lengths, times, colours and palette names are caught', () => {
  const bad = '.a{padding:0.5rem 1em;transition:color .2s;color:var(--primary);box-shadow:0 0 0 0 rgb(0 0 0/.5)}';
  assert.deepEqual(rawValues(bad).map((v) => v.value), ['0.5rem', '1em', '.2s', 'rgb(0 0 0/.5)', 'var(--primary']);
  assert.deepEqual(rawValues('.a{margin:0;padding:var(--space-s);color:var(--text-strong);width:50%;flex:1 1 66ch}').map((v) => v.value), ['66ch']);
  assert.deepEqual(rawValues('@media (min-width:64em){.a{margin:0}}'), []);
});

test('font sizes are type tokens: no invented sizes, nothing that follows the window', () => {
  assert.deepEqual(badFontSizes('.a{font-size:var(--text-l)}.b{font-size:inherit}.c{font:700 var(--text-s)/1 var(--mono)}.d{font:inherit}'), []);
  assert.deepEqual(badFontSizes('.a{font-size:1.1rem}.b{font-size:calc(100vw / 120)}.c{font:700 1rem/1 var(--sans)}.d{font-size:larger}').map((v) => v.value),
    ['font-size:1.1rem', 'font-size:calc(100vw / 120)', 'font-size:larger', 'font:700 1rem/1 var(--sans)']);
  assert.equal(badFontSizes('html{font-size:max(100%,calc(100vw / 120))}').length, 1);
});

test('media queries use the listed widths only', () => {
  assert.deepEqual(badBreakpoints('@media (width<48em){}@media (min-width:64em),(max-height:37.5em){}'), []);
  assert.deepEqual(badBreakpoints('@media (max-width:56.25em){}').map((v) => v.value), ['56.25em']);
});

test('every edition defines every token of the first one', () => {
  const dir = mkdtempSync(join(tmpdir(), 'editions-'));
  const brand = ':root{--ring-ink:0;--ring-dot:0;--lockup-word:0;--paint:0;';
  for (const [name, css] of [['2026-a', `${brand}--x:1;--y:2}`], ['2027-b', `${brand}--x:3}`]]) {
    mkdirSync(join(dir, name));
    writeFileSync(join(dir, name, 'tokens.css'), css);
  }
  assert.deepEqual(checkTokens(dir), ['src/editions/2027-b: missing --y']);
  rmSync(dir, { recursive: true });
});

test('the side-stripe card is caught, however it is spelled', () => {
  const found = (css) => sideStripes(css).length;
  assert.equal(found('.a{border-radius:var(--radius-m);background:var(--surface-raised);border-left:var(--stroke-3) solid var(--highlight)}'), 1);
  assert.equal(found('.a{border-radius:1rem;background-color:var(--x)} @media print{.a{border-inline-start:var(--stripe)}}'), 1);
  assert.equal(found('.a,.b{border-radius:1rem;background:var(--x)}\n.b{border-right-width:.25rem}'), 1);
  assert.equal(found('.a{border-radius:1rem;background:var(--x);border-width:0 0 0 .25rem;border-style:solid}'), 1);
  assert.equal(found('.a{border-radius:1rem;background:var(--x);box-shadow:inset .25rem 0 0 var(--y)}'), 1);
  // A quote's rule, a full border and a highlighted code line are fine
  assert.equal(found('blockquote{border-left:.25rem solid var(--x)}'), 0);
  assert.equal(found('.a{border-radius:1rem;background:var(--x);border:.0625rem solid var(--y)}'), 0);
  assert.equal(found('.a{background:var(--x);box-shadow:inset .25rem 0 0 var(--y)}'), 0);
  assert.equal(found('.a{border-radius:1rem;background:none;border-left:.25rem solid}'), 0);
});

test('a diagram typed as text is caught, a folder tree is not', () => {
  assert.equal(asciiDiagrams("```text\n.----.\n| Pi |\n'----'\n```\n").length, 1);
  assert.equal(asciiDiagrams('```\n┌────┐\n│ Pi │\n└────┘\n```\n').length, 1);
  assert.equal(asciiDiagrams('```text\nsrc/\n├── a\n└── b\n```\n').length, 0);
  assert.equal(asciiDiagrams('```console\n+-----+\n| id  |\n+-----+\n```\n').length, 0);
});
