// Posts can be dropped in as a folder, and a mistake is explained instead of breaking the build oddly.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, sep } from 'node:path';
import { idOf, slashed } from '../scripts/covers.mjs';
import { postProblems, slugOf } from '../scripts/posts.mjs';
import { goodTag, tagsOf } from '../src/lib/tags.mjs';

const GOOD = { title: '"A post"', date: '2026-01-02', description: '"One sentence."' };
const page = (over = {}, body = 'Words.') => `---\n${Object.entries({ ...GOOD, ...over }).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${v}`).join('\n')}\n---\n\n${body}\n`;

/** The problems with one made-up post folder. */
function why(files) {
  const dir = mkdtempSync(join(tmpdir(), 'vl-posts-'));
  try {
    for (const [f, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, f)), { recursive: true });
      writeFileSync(join(dir, f), text);
    }
    return postProblems(dir).join('\n');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('the real posts are all fine', () => assert.deepEqual(postProblems(), []));

test('a title, a date and a description are enough, in .md or .mdx', () => {
  assert.equal(why({ 'life/a-post/index.md': page(), 'gaming/b/index.mdx': page() }), '');
  assert.equal(why({ 'life/a/index.md': page({}, '![A](./photo.jpg "Words") ![B](photo.jpg) ![C](https://example.com/x.png)\n\n```md\n![no](./gone.jpg)\n```'), 'life/a/photo.jpg': 'x' }), '');
  // Notepad saves Windows line endings
  assert.equal(why({ 'life/a/index.md': page().replace(/\n/g, '\r\n') }), '');
});

test('a draft may still be missing its words', () => {
  assert.equal(why({ 'life/a/index.md': page({ draft: 'true', title: undefined, description: '""' }) }), '');
});

test('each mistake says what to fix', () => {
  const cases = [
    [{ 'life/loose.md': page() }, /would not show up/],
    [{ 'food/a/index.md': page() }, /no section "food"/],
    [{ 'life/My Post/index.md': page() }, /like "my-post"/],
    [{ 'life/a/index.md': page(), 'life/a/index.mdx': page() }, /both/],
    [{ 'life/a/index.md': 'Only words' }, /no front matter/],
    [{ 'life/a/index.md': '---\ntitle: "a\n---\n' }, /can't be read/],
    [{ 'life/a/index.md': page({ title: undefined }) }, /needs a title/],
    [{ 'life/a/index.md': page({ description: undefined }) }, /needs a description/],
    [{ 'life/a/index.md': page({ date: undefined }) }, /needs a date/],
    [{ 'life/a/index.md': page({ date: '"someday"' }) }, /is not a date/],
    [{ 'life/a/index.md': page({ status: 'done' }) }, /status "done"/],
    [{ 'life/a/index.md': page({ tags: 'android' }) }, /tags is a list/],
    [{ 'life/a/index.md': page({ tags: '["ci/cd"]' }) }, /tag "ci\/cd"/],
    [{ 'life/a/index.md': page({ coverImage: './gone.jpg' }) }, /coverImage: "\.\/gone\.jpg" is not/],
    [{ 'life/a/index.md': page({}, '![A](./photo.jpg)') }, /picture "\.\/photo\.jpg" is not/],
    [{ 'life/a/index.md': page({}, '![A](./photo.jpg)'), 'life/a/Photo.JPG': 'x' }, /match the capitals/],
  ];
  for (const [files, message] of cases) assert.match(why(files), message);
});

test('tags that only differ in capitals or spaces are one tag', () => {
  assert.deepEqual(tagsOf(['Raspberry Pi', 'raspberry-pi', 'WSL', 2026]), ['raspberry-pi', 'wsl', '2026']);
  assert.ok(goodTag('node.js') && goodTag('c++') && !goodTag('c#') && !goodTag('what?'));
});

test('titles become addresses, and paths use forward slashes everywhere', () => {
  assert.equal(slugOf('What’s new in C++? A café’s guide'), 'whats-new-in-c-a-cafes-guide');
  assert.equal(idOf(join('blog', 'life', 'a'), 'blog'), 'life/a');
  assert.equal(slashed(['a', 'b'].join(sep)), 'a/b');
});
