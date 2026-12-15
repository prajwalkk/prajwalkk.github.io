#!/usr/bin/env node
// Run by the pre-commit hook: a draft must never get into git. Drafts stay on this PC as untracked
// files. Once one is committed, dropping that commit (git reset, checkout, rebase) deletes the files.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Newly staged files under src/content that belong to a draft, in the repository at `cwd`. */
export function stagedDrafts(cwd = process.cwd()) {
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const added = git('diff', '--cached', '--name-only', '-z', '--no-renames', '--diff-filter=A', '--', 'src/content', 'vetting').split('\0').filter(Boolean);
  const staged = (f) => { try { return git('show', `:${f}`); } catch { return ''; } };
  // Either copy counts: what is being committed, and what is on disk
  const isDraft = (f) => [staged(f), existsSync(join(cwd, f)) ? readFileSync(join(cwd, f), 'utf8') : '']
    .some((text) => /^draft: *true/m.test(text.match(/^---\r?\n[\s\S]*?\r?\n---/)?.[0] ?? ''));
  // A file belongs to a draft if it is one, or sits in a post folder whose index is one
  // ...or is the critique record of one
  const post = (f) => f.match(/^vetting\/(.+)\.md$/)?.[1];
  const owners = (f) => (post(f) ? [`src/content/blog/${post(f)}/index.md`, `src/content/blog/${post(f)}/index.mdx`] : [f, `${dirname(f)}/index.md`, `${dirname(f)}/index.mdx`]);
  return added.filter((f) => owners(f).some((p) => /\.mdx?$/.test(p) && isDraft(p)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const drafts = stagedDrafts();
  if (drafts.length) {
    console.error(`Drafts must stay untracked, so this commit is refused:\n${drafts.map((f) => `  ${f}`).join('\n')}\nUnstage them (the files stay): git reset -- <file>`);
    process.exit(1);
  }
}
