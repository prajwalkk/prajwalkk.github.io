// Runs this repo's own tools with the Node that is already running. Names like `npx` and `.bin/astro`
// can't be started directly on Windows, so the scripts name the file instead: the same call works everywhere.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
export const impeccable = join(root, 'node_modules/impeccable/cli/bin/cli.js');

/** `astro build ...`, with extra environment variables. Only errors are printed. */
export const astro = (args, env = {}) =>
  execFileSync(process.execPath, [join(root, 'node_modules/astro/bin/astro.mjs'), ...args], { cwd: root, env: { ...process.env, ...env }, stdio: ['ignore', 'ignore', 'inherit'] });
