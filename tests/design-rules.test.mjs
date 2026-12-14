// Unit tests for the rules in scripts/design-rules.mjs (DESIGN.md is the spec).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { americanisms, badFonts, contrast, contrastFailures, emails, isCoolGrey, monetisation, parseTokens, pxUnits, rawColours } from '../scripts/design-rules.mjs';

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
