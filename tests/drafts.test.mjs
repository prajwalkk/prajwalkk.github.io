// Drafts are untracked files that nothing may delete or overwrite. These run in a throwaway repository.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stagedDrafts } from '../scripts/check-drafts.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

test('a staged draft and its pictures are caught, a finished post is not', () => {
  const dir = mkdtempSync(join(tmpdir(), 'vl-drafts-'));
  // A hook’s GIT_DIR would point git at the real repository
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  const saved = process.env;
  process.env = env;
  try {
    const git = (...a) => execFileSync('git', a, { cwd: dir, env, stdio: 'ignore' });
    const write = (f, text) => { mkdirSync(join(dir, f, '..'), { recursive: true }); writeFileSync(join(dir, f), text); };
    git('init', '-q');
    write('src/content/blog/life/wip/index.mdx', '---\ntitle: a\ndraft: true\n---\n');
    write('src/content/blog/life/wip/photo.png', 'x');
    write('src/content/blog/life/done/index.md', '---\ntitle: b\ndraft: false\n---\ndraft: true\n');
    write('vetting/life/wip.md', 'x');
    write('vetting/life/done.md', 'x');
    git('add', 'src', 'vetting');
    assert.deepEqual(stagedDrafts(dir).sort(), ['src/content/blog/life/wip/index.mdx', 'src/content/blog/life/wip/photo.png', 'vetting/life/wip.md']);
    // Staging only a picture must not slip through
    git('rm', '-r', '-q', '--cached', 'src', 'vetting');
    git('add', 'src/content/blog/life/wip/photo.png');
    assert.deepEqual(stagedDrafts(dir), ['src/content/blog/life/wip/photo.png']);
  } finally {
    process.env = saved;
    rmSync(dir, { recursive: true, force: true });
  }
});

test('no script, hook or workflow runs a git command that can delete local files', () => {
  const files = ['publish.sh', 'package.json', ...['.githooks', 'scripts', '.github/workflows', 'tests/visual', 'src/integrations']
    .flatMap((d) => readdirSync(join(root, d)).filter((f) => /(\.(mjs|sh|yml)|pre-commit)$/.test(f)).map((f) => `${d}/${f}`))];
  const danger = /\bgit\s+(clean|stash|checkout|switch|restore|rm|reset\s+(-q\s+)?--(hard|keep|merge))\b/;
  for (const f of files) {
    const code = readFileSync(join(root, f), 'utf8').replace(/^\s*(#|\/\/).*$/gm, '');
    assert.doesNotMatch(code, danger, f);
  }
});
