// A cover’s picture is part of what the cover is made from, and comes from the post’s own folder.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { coverProblem, stampOf } from '../scripts/covers.mjs';

test('a cover goes stale when its picture changes or goes away', () => {
  const dir = mkdtempSync(join(tmpdir(), 'vl-cover-'));
  try {
    const post = { dir, section: 'life', title: 'A post', cover: './cover.png', coverImage: join(dir, 'photo.png') };
    writeFileSync(join(dir, 'cover.png'), 'drawn');
    writeFileSync(post.coverImage, 'one');
    writeFileSync(join(dir, 'cover.json'), JSON.stringify(stampOf(post, 'drawn')));
    assert.equal(coverProblem(post), undefined);
    assert.match(coverProblem({ ...post, coverImage: undefined }), /picture/);
    writeFileSync(post.coverImage, 'two');
    assert.match(coverProblem(post), /picture/);
    rmSync(post.coverImage);
    assert.match(coverProblem(post), /photo\.png is missing/);
    assert.match(coverProblem({ ...post, coverImage: join(dir, '../elsewhere.png') }), /own folder/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
