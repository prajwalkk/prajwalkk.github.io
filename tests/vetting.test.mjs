// A finished post can't pass without a passing critique of exactly what it says now, and a detector
// run that did not finish is never read as clean. Made-up posts in a throwaway folder.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { judge, scanRendered } from '../scripts/check-rendered.mjs';
import { postHash, vetProblems } from '../scripts/vetting.mjs';

test('a finished post needs a current, passing record with its findings written down', () => {
  const dir = mkdtempSync(join(tmpdir(), 'vl-vet-'));
  const blog = join(dir, 'blog'), vetting = join(dir, 'vetting'), post = join(blog, 'life/a');
  const write = (f, text) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); };
  const text = (draft, words) => `---\ntitle: a\ndraft: ${draft}\n---\n${words}\n`;
  const record = ({ verdict = 'pass', detector = 'clean', body = 'Nothing to fix.', id = 'life/a' } = {}) =>
    write(join(vetting, 'life/a.md'), `---\npost: ${id}\nhash: ${postHash(post)}\ndetector: ${detector}\nverdict: ${verdict}\n---\n\n## Findings\n\n${body}\n`);
  const why = () => vetProblems(blog, vetting).join('\n');
  try {
    assert.match(why(), /no posts/);
    write(join(post, 'index.md'), text(false, 'Words'));
    write(join(post, 'photo.png'), 'one');
    assert.match(why(), /no critique record/);
    record();
    assert.equal(why(), '');
    record({ verdict: 'pending' });
    assert.match(why(), /verdict is "pending"/);
    record({ detector: 'findings' });
    assert.match(why(), /detector/);
    record({ body: '[CRITIQUE: to do]' });
    assert.match(why(), /not written down/);
    record({ id: 'life/b' });
    assert.match(why(), /another post/);
    record();
    write(join(post, 'photo.png'), 'two');
    assert.match(why(), /changed after its critique/);
    record();
    write(join(post, 'index.md'), text(false, 'Other words'));
    assert.match(why(), /changed after its critique/);
    // A vetted draft can be published without a second critique
    write(join(post, 'index.md'), text(true, 'Words'));
    record();
    write(join(post, 'index.md'), text(false, 'Words'));
    assert.equal(why(), '');
    write(join(blog, 'life/loose.md'), text(false, 'Words'));
    assert.match(why(), /slip past/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('only a finished detector run is believed', async () => {
  assert.deepEqual(judge({ status: 0, stdout: '[]', stderr: '' }), { findings: [] });
  assert.equal(judge({ status: 2, stdout: '[{"antipattern":"side-tab"}]', stderr: '' }).findings.length, 1);
  for (const run of [{ status: 1, stdout: '', stderr: 'HTTP 404' }, { status: 0, stdout: '', stderr: '' }, { status: null, stdout: '[]', stderr: '' }, { status: 1, stdout: '[]', stderr: '' }, { status: 2, stdout: '[]', stderr: '' }]) {
    assert.match(judge(run).error, /did not finish/);
  }
  assert.match((await scanRendered(tmpdir(), [])).join(), /no pages/);
  assert.match((await scanRendered(tmpdir(), ['/nowhere-at-all/'])).join(), /HTTP 404/);
});
