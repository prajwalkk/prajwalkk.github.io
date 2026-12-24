// Says what is wrong with a dropped-in post in plain words, before Astro trips over it.
// A build stops; `npm run dev` only warns, so a half-written draft doesn't get in the way.
import { resolve } from 'node:path';
import { postProblems } from '../../scripts/posts.mjs';

export default function checkPosts() {
  return {
    name: 'vl-check-posts',
    hooks: {
      'astro:config:setup': ({ command, logger }) => {
        if (command !== 'build' && command !== 'dev') return;
        const problems = postProblems(process.env.VL_CONTENT ? resolve(process.env.VL_CONTENT, 'blog') : undefined);
        if (!problems.length) return;
        if (command === 'build') throw new Error(`Some posts need fixing first:\n${problems.map((p) => `  ${p}`).join('\n')}`);
        for (const p of problems) logger.warn(p);
      },
    },
  };
}
