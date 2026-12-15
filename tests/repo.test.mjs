// The whole repository must pass the design rules, and the built site (if built) must pass the page checks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { checkAll } from '../scripts/check-design.mjs';
import { checkHtml, checkSite } from '../scripts/check-site.mjs';
import { staleCovers } from '../scripts/covers.mjs';
import { vetProblems } from '../scripts/vetting.mjs';

test('every source file follows DESIGN.md', () => {
  assert.deepEqual(checkAll(), []);
});

test('page checks catch the common slips', () => {
  const good = '<html lang="en-IN"><body><h1>Hi</h1><a href="/">Home</a><img src="a.png" alt=""></body></html>';
  assert.deepEqual(checkHtml(good), []);
  const bad = '<html><body><h1>a</h1><h1>b</h1><a href="mailto:x@y.com"></a><img src="a.png"><p>my favorite color</p></body></html>';
  const p = checkHtml(bad).join('\n');
  for (const want of ['lang="en-IN"', '2 <h1>', 'no alt', 'no name', 'mailto', 'favourite', 'colour']) assert.match(p, new RegExp(want.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
});

test('the built site passes the page checks', { skip: !existsSync(new URL('../dist', import.meta.url)) && 'no dist/ (run npm run build)' }, () => {
  assert.deepEqual(checkSite(), []);
});

test('every committed cover matches its post (title, section and look)', () => {
  assert.deepEqual(staleCovers(), []);
});

test('every finished post has a passing critique of its current content', () => {
  assert.deepEqual(vetProblems(), []);
});
