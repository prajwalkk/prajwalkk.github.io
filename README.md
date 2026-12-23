# prajwalkk.github.io

Prajwal's site: portfolio, resume, and **Vadey Loop**, the blog. Built with [Astro](https://astro.build/), Vue islands and GSAP, published to GitHub Pages and ready for nginx on a Raspberry Pi.

```sh
nvm use            # the Node version in .nvmrc
npm ci
npx playwright install chromium   # once; add --with-deps if Linux lacks the system libraries
npm run dev        # http://localhost:4321, drafts included
npm run build      # type check + static build into dist/
npm run verify     # every check below, in order: run this before every pull request
./publish.sh "Add the Pi-hole post"   # verify, leave drafts out, commit and push (--dry-run: checks only)
```

**Read [DESIGN.md](DESIGN.md) before changing anything.** It is the design language and the rules, and the checks below enforce it.

## Checks

`npm run verify` runs all of these, in this order. CI runs the same command (the `verify` job) on every pull request, every push to `main` and the daily build, and `publish.sh` runs it before it pushes.

| Step | What it checks |
|---|---|
| `check:design` | Source against DESIGN.md: tokens only (no raw colours, sizes, spaces or times, and no unlisted breakpoints, outside the edition), no cool greys, the three fonts, brand files only through `src/lib/brand.ts`, AA contrast for every token pair, British spelling in posts, no email, no ads |
| `check:tokens` | Every edition defines every token the first one does |
| `build:checks` | `astro check` and the build, with scheduled (future-dated) posts included. `dist/` is then not the live site: `npm run build` leaves them out |
| `test` | Unit tests for the rules and the rehype plugins, the whole repo, the built pages, and a passing critique record for every finished post (`vetting/`) |
| `check:posts` | Runs inside every build: each post folder can be dropped in as it is |
| `check:site` | Built pages: British spelling of visible text, one h1, `lang`, alt text, named buttons and links, no mailto, no ads |
| `check:impeccable` | [Impeccable](https://impeccable.style) detector: AI tells and design anti-patterns, with element rules on `.astro`, `.vue` and HTML. Settings are in `.impeccable/config.json` |
| `check:rendered` | Impeccable on the built HTML of every page and finished post (390 and 1360 wide, light and dark, motion off): the tells a source scan can't see. Fails closed: a missing page, a detector that errors or scans nothing, or one that misses a planted side stripe all fail |
| `check:browser` | Chromium on every page in the sitemap at seven widths from 320 to 3840, light and dark, plus motion on, forced colours, 200% zoom, a 2x screen and print: nothing scrolls sideways (only code blocks may), tap targets 2.75rem+, no side stripe on a rounded, tinted box (computed), the jump menu opens and fits |
| `check:visual` | Screenshots of made-up pages against the approved set in `tests/visual/approved/`. After an intended change: `npm run visual:approve` |

- Same result on any machine: Node is pinned in `.nvmrc`, tools are exact in `package.json` and `package-lock.json`, and the browser check fetches nothing from the internet.
- `npm install` and `npm ci` point git at `.githooks/`, so the pre-commit hook (design rules on staged files, fast tests) runs on every commit. Skip it once with `git commit --no-verify`.
- `.claude/settings.json` tells Claude Code to read DESIGN.md at the start of a session and runs `check:design` after every file edit (it blocks on a broken rule).
- A word that is right but looks American (a quote, a name) goes in `.spelling-allow`, one per line.
- The Impeccable skill for Claude Code is in the repo; it downloads its engine on first use.

## Writing a post

```sh
npm run new -- gaming "Why I still play Age of Empires"   # makes the folder and a draft, dated today
```

Or drop in a folder of your own: `src/content/blog/<section>/<slug>/index.md` (or `.mdx`), with its pictures beside it. Sections: `system-design`, `tech-escapades`, `gaming`, `life`. The URL is `/<section>/<slug>/`. It needs only this:

```yaml
---
title: "Why I still play Age of Empires"
date: 2026-12-31
description: "One sentence for lists, feeds and link previews."
draft: true
---
```

Lists, tags, feeds, the sitemap and the older/newer links update by themselves. `npm run check:posts` says what to fix if something is off (a wrong section, a missing picture, a tag that can't be an address); every build runs it first. `templates/post.mdx` shows every field and block. These commands work in Windows, WSL, macOS and Linux; `publish.sh` and the screenshot tests need WSL, macOS or Linux.

- A picture on its own line becomes a figure; the text in quotes is the caption, and links work in it.
- `<Shelf>` lines up several pictures at one height.
- Code blocks: `title="file.py"` names the tab, `{3}` or `// [!code highlight]` highlights a line, `// [!code ++]` and `// [!code --]` mark changes.
- `> [!NOTE]`, `> [!TIP]` and `> [!WARNING]` make callouts (rules for notes, a painted notice for warnings).
- `<Flow>` draws a diagram from Markdown lists (`import Flow from '~/components/Flow.astro'`; see DESIGN.md §7). No ASCII art.
- `status` is `batter`, `frying` or `crisp`. Drafts and future-dated posts stay off the live site; a daily build publishes them on their date.

**Vet before publishing.** A finished post needs a passing critique of its current content: write it, `npm run vet -- <section>/<slug>` (builds the page, runs the detector, takes screenshots, writes `vetting/<section>/<slug>.md`), run the Impeccable critique on that page, fix, set `verdict: pass` with the findings written down, then `./publish.sh`. `publish.sh` and `npm test` refuse a post with no record, a stale one (the text or pictures changed after the critique), or a verdict that isn't `pass`. DESIGN.md §10 has the steps.

Every post also gets a plain Markdown copy (`/<section>/<slug>/index.md`), and there are RSS feeds for the whole blog (`/index.xml`) and each section (`/<section>/index.xml`), plus `/sitemap.xml`. URLs match the old Hugo site.

## Yearly editions

Like Lynn Fisher's site, the look changes once a year and everything else stays put.

- **Core** (`src/styles/core.css`, `src/components`, `src/pages`): structure, menu, Markdown, feeds, SEO, terminal, jump-to menu (`/` or Ctrl+K), code blocks, outline, house rules.
- **Edition** (`src/editions/<year>-<name>/`): `fonts.css` (typefaces), `tokens.css` (palette and scales), `edition.css` (decoration), `code-theme.mjs` (code colours) and `edition.ts` (kitchen names, status labels, 404 and About wording).

2026 is **Darshini**: red oxide, sign-painter gold, the printed bill and a tiled floor. For 2027, copy the folder, change it, and point `src/editions/current.ts` and the `codeTheme` import in `astro.config.mjs` at it.

House rules: rem units, WCAG AA contrast, 2.75rem tap targets, visible focus, hover for mice only, nothing loops for ever, and all motion turns off with reduced motion. British spelling. No email address on the site, and no ads.

## Brand

`src/assets/brand/` is the single source for every logo, icon, social card and brand animation; its `README.md` is the spec (two marks, size ladder, colourways, lockups, rules). Change files there, never copies.

- The site inlines marks from it (`src/lib/brand.ts`, `<BrandSvg>`), turning the kit's fixed colours into theme variables so one file works on red, cream and dark.
- `src/integrations/brand-files.mjs` serves `web/` at the site root (favicons, manifest, app icons) and `social/` at `/social/`, plus the old addresses (`/share.png`, `/logo.svg`, `/spinner.svg`).
- Home: the painted Vadey Loop mark paints itself on (`motion/paint-on`). Nav: the mark shrinks into the prajwalkk ∞ as you scroll (`src/scripts/logo-morph.ts`, thresholds from the brand README). Blog bar: the Vadey Loop horizontal lockup. About: the prajwalkk stacked lockup. Footer: the prajwalkk horizontal lockup. Loader and 404: the vada ring (`motion/vada-ring`).
- Share cards: `og-prajwalkk.png` for the site, `og-vadey-loop.png` for the blog, unless a post has its own cover (`npm run cover -- <section>/<slug>` makes one from the title).

## Deploying

`.github/workflows/pages.yml` builds on every push to `main` and every morning, publishes to GitHub Pages and pings IndexNow. Pull requests are checked, not deployed. To also copy each build to the Pi, see `deploy/README.md`.
