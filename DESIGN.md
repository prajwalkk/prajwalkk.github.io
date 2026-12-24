# prajwalkk design language

The rules every change to this site follows. Read this file and `src/assets/brand/README.md` before changing anything that people see. If a change needs to break a rule, ask Prajwal first and update this file in the same pull request.

"Crisp outside, nerdy inside." The site is **prajwalkk** (Prajwal's portfolio, resume and About). Its blog is **Vadey Loop** (tech, ideas, life, opinions), and it uses the same design. Readers are engineers and gamers first, recruiters second. The tone is casual, funny and honest about what broke.

## 1. Core and editions

Like Lynn Fisher's site, the look changes once a year and everything else stays put.

| Layer | Where | Changes |
|---|---|---|
| **Core** | `src/styles/core.css`, `src/components/`, `src/pages/`, `src/lib/`, `src/scripts/` | Never per edition. It never hard-codes a colour, size, space or time: only edition tokens. |
| **Edition** | `src/editions/<year>-<name>/` | Swapped once a year: `fonts.css` (typefaces), `tokens.css` (palette and scales), `edition.css` (decoration), `code-theme.mjs` (code colours), `cover.mjs` (share pictures), `kitchen.mjs` (section nicknames), `edition.ts` (flavour text and font preloads). |

`src/editions/current.ts` and the `codeTheme` import in `astro.config.mjs` pick the edition. A new edition is a new folder; don't edit an old edition into a new one. It must define every token the first edition defines (`check:tokens`), and its palette must pass the contrast and no-cool-grey rules.

The core always contains: Work, Resume, Blog and About in the menu; posts in Markdown/MDX; RSS, sitemap and SEO; URLs that never change; the hero terminal; the jump-to menu (`/` or Ctrl+K); code blocks; the reading outline; and these rules.

### 2026 edition: Darshini

A Bangalore darshini, the small stand-and-eat tiffin place: a red-oxide painted menu board with gold lettering, a pale red-oxide wash wall, a printed bill and a matching flat red-oxide footer.

- **Board** (header, hero) and **Floor** (footer) are flat, shadowless red-oxide bars with a subtle `--border-board` inner seam and gold lettering. **Wall** (page) is a pale red-oxide wash. **Bill** (post facts) is white paper with torn zigzag edges, set in monospace. **Vada ring** is the reading progress, the loader and the 404.
- Kitchen names sit *under* the plain section names: System design / The Batter, Tech escapades / Deep Fried, Gaming / Extra Chutney, Life / Horlicks. In one-line filters and tags they follow it: "Life · Horlicks". Plain names always lead.
- Status labels are long and plain: `batter` = "Batter (rough notes)", `frying` = "Frying (still in progress)", `crisp` = "Crisp (finished)".

## 2. Colour

Use tokens only (`var(--name)`), never a hex value in core code. Light and dark are designed separately, never inverted. No cool greys anywhere.

There are two layers of names. The **palette** (table below) is what an edition paints with. **Components read the aliases**, which say what a colour is for, and `check:design` rejects a palette name in component CSS:

| Alias | Palette |
|---|---|
| `--surface-page`, `--surface-raised`, `--surface-paper`, `--surface-tint`, `--surface-board` | theme, entry, slip, code-bg, board |
| `--text-strong`, `--text-body`, `--text-muted`, `--link` | primary, content, secondary, accent |
| `--border-subtle`, `--border-strong`, `--border-board` | border, dot, board-line |
| `--focus-ring`, `--focus-ring-on-board` | accent, paint |
| `--text-on-board`, `--text-on-board-muted`, `--accent-on-board` | chalk, chalk-dim, paint |
| `--highlight`, `--track` | vada, raw |

The bill, the terminal and code blocks keep their own names (`--slip-*`, `--term-*`, `--code-*`).

| Token | Light | Dark | Use |
|---|---|---|---|
| `--board` | `#7A2215` | `#4A160D` | Header, hero, floor |
| `--board-line` | `#93321F` | `#64231A` | Lines on the board |
| `--paint` | `#FFCB3D` | `#FFCB3D` | Gold lettering, active-menu underline |
| `--chalk` | `#FBEDE2` | `#FBEDE2` | Text on the board |
| `--theme` | `#F4D9CB` | `#1B0E0B` | Wall: page background |
| `--entry` | `#FAEAE1` | `#26140F` | Raised surfaces |
| `--slip` | `#FFFEF8` | `#EFE8D2` | The bill (pale paper in both themes) |
| `--primary` | `#25100A` | `#F6E6DD` | Headings |
| `--content` | `#2F1710` | `#E4D1C6` | Body text |
| `--secondary` | `#6B3A2B` | `#C29C8C` | Meta text |
| `--accent` | `#8A1C0C` | `#FFC55A` | Links |
| `--border` | `#E3B6A2` | `#3C211A` | Rules and borders |
| `--vada` | `#B8610E` | `#E3922F` | Ring and highlights |
| `--code-block-bg` | `#2A0F0A` | `#120806` | Code blocks |

The full set is in `src/editions/2026-darshini/tokens.css`. Contrast is WCAG AA at least: 4.5:1 for text and 3:1 for graphics and focus rings, against the surface they sit on. Check both themes.

## 3. Type

Three families, self-hosted from `public/fonts/` under the SIL OFL:

- **Unbounded 700** for the logo wordmark and headings (`--sign`).
- **Inter** for body text and UI (`--sans`).
- **JetBrains Mono** for code, the terminal, the bill and buttons (`--mono`).
- **Anek** for Kannada only (ವಡೆ). Never for Latin text.

No other fonts. Don't bring back Atkinson Hyperlegible or Anek Latin.

`public/fonts/anek-kannada.woff2` is subsetted to ವಡೆ (2.5 KB, down from 108 KB). `check:site` fails on any other Kannada letter. To add one, subset the full Anek Kannada font again with fontTools, and keep U+0CBC or the vowel signs stop joining: `pyftsubset full.woff2 --flavor=woff2 --layout-features='*' --layout-scripts='*' --text='ವಡೆ' --unicodes=U+0CBC`. Look at the result.

### Type scale

Every size, space, radius, stroke, shadow and time comes from the edition's `tokens.css`. `check:design` fails on a raw value in `src/styles/`, or in a `<style>` in components, pages or layouts (`0`, percentages and viewport units are fine). If nothing fits, add a token and say why in the pull request.

| Family | Tokens |
|---|---|
| Space | `--space-3xs` .25, `2xs` .5, `xs` .75, `s` 1, `m` 1.25, `l` 1.5, `xl` 2, `2xl` 3, `3xl` 4.5rem |
| Corners | `--radius-s` .25, `--radius-m` .5, `--radius-l` .75rem, `--radius-round` |
| Lines | `--stroke-1` .0625, `--stroke-2` .125, `--stroke-3` .25rem; `--rule-strong`, `--rule-soft` |
| Depth | `--elev-2`, `--elev-3`, `--elev-key`; shades `--shade-1` to `--shade-3`, `--sheen` |
| Motion | `--dur-0` .2s, `--dur-1` .35s, `--dur-2` .6s, `--dur-blink`, `--ease` |
| Layers | `--z-sticky`, `--z-overlay` |
| Layout | `--container`, `--container-pad`, `--measure-prose`, `--measure-ui`, `--tap` (2.75rem), and the component sizes listed after them |

Fonts are the three roles `--sign`, `--sans` and `--mono`, declared with their files in the edition's `fonts.css`.

Rules of the system:

- Light and dark differ in token values only. A component doesn't restyle itself under `[data-theme=dark]` (swapping the toggle's icon is the one exception).
- One component per job: `PostCard`, `Chip` (chips and pills), `BlogHeader`, the outline. A page picks a variant; it doesn't restyle one.
- Decoration (shadows, textures, mask edges, gradients) belongs in the edition's `edition.css`, so next year can drop it.
- The brand tokens `--ring-ink`, `--ring-dot`, `--lockup-word` and `--paint` colour the brand SVGs. Every edition needs them.
- Anything that needs a rule broken is asked first and written down here in the same pull request.

| Token | rem | Line height | Use |
|---|---|---|---|
| `--text-h1` | 2, and 2.5 from 64em | 1.15, then 1.1 | Page titles (the home hero keeps `--text-hero`) |
| `--text-hero` | 1.75 to 2.25 (2.8vw, capped) | 1.1 | The home headline: a headline, not a poster |
| `--text-display` | 3 to 4.5 (8vw, capped) | 1 | The 404 only |
| `--text-h2` | 1.5 | 1.2 | Section headings |
| `--text-h3` | 1.25 | 1.25 | Titles of items in a list or timeline |
| `--text-xl` | 1.25, and 1.1875 from 48em | 1.5 | The lead paragraph under an h1 |
| `--text-l` | 1.125, and 1.0625 from 48em | 1.65 | Body text and descriptions, posts included |
| `--text-m` | 1 | | Nav, utility links, controls |
| `--text-s` | 0.875 | | Mono meta, chips, code, captions |
| `--text-xs` | 0.8125 | | Pills and footer small print |

**No viewport-scaled root font size.** `html` stays at the reader's own size (16px by default) at every width, and nothing else grows with the window past a phone, except the two capped clamps above. Wide screens get more margin, not bigger type. The page lives in one centred frame, `--container` (66rem); prose is at most `--measure-prose` (58ch, about 78 characters in Inter) wide. Nav and footer links are at body size or smaller. Body text never goes below 1rem. `check:design` fails on any `font-size` that isn't `var(--text-*)` or `inherit` (and a `font` shorthand without a `--text-*` size), and `check:browser` fails if the root isn't 16px at any width. Mono is for code, labels and slugs, never for item titles.

## 4. Buttons and links

Buttons are terminal prompts with labels in words: `> See my work _`. Mono, a `>` before and a `_` cursor after as decoration. The cursor blinks three times, then stops (it blinks on hover with a mouse). They are square-cornered, never pill-shaped or rounded. The class is `.cta`. The header's `$ cd` trigger is drawn as a keycap with a `/` key hint.

- **Chips** (`.chip`) are interactive: section filters, tags, the section label under a post title. Mono, a 0.0625rem `--border` edge, `--entry` fill; hover fills with `--code-bg`.
- **Pills** (`.pill`) are static: the status of a post or project that isn't finished. Inter 600, `--code-bg` fill, no edge.
- Both are square-cornered (`--radius-s`), never pill-shaped, despite the name.
- **Utility links** (`.util`: All posts, Browse by tag, RSS, Source, View as Markdown) are Inter 600, `--text-m`, underlined.
- Links in text are underlined. Links use `--accent`, except on the bill, which uses `--slip-link`. Links to other sites open in a new tab (a rehype plugin does this).

## 5. Brand

`src/assets/brand/` is the **single source** for every logo, lockup, icon, social card and brand animation. Its `README.md` is the spec. Follow it, and change files there, never in copies.

- **prajwalkk** (the site, the person) uses the ∞ mark. **Vadey Loop** (the blog) uses the loop controller.
- **Vadey Loop size ladder:** `vadey-loop-paint` at 160px and up, `vadey-loop-full-brush` from 128 to 160px, `vadey-loop-full` from 64 to 128px, `vadey-loop-compact` from 24 to 64px, and ∞ below 24px. Brush and paint versions are for large sizes only.
- **Colourways:** use yellow `#FFCB3D` with brass `#F0AC45` on red or dark, and `-light` (red `#7A2215` with burnt brass `#B8541F`) on cream or white. Never put yellow on cream. The wordmark is `#FBEDE2` on red and `#2A120C` on cream.
- **Use it, don't redraw it:** inline marks with `<BrandSvg svg={brand.…} />` from `src/lib/brand.ts`, which maps the kit's colours to theme variables. Web icons and social cards are served from the kit by `src/integrations/brand-files.mjs`. Don't copy brand files into `public/`.
- **Placement:** the home hero shows the painted mark with the paint-on reveal. The nav shows the mark that morphs into ∞ as you scroll (thresholds are in `src/lib/logo.ts` and match the brand README). Blog list pages (`/blog/`, sections, tags) put the Vadey Loop horizontal lockup beside their heading (above it on tablets and phones), linked to `/blog/`; there is no separate blog bar. About uses the prajwalkk stacked lockup (beside the text from 64em, after it below), and the footer uses the prajwalkk horizontal lockup. The loader and 404 use the vada ring. Share cards are `og-prajwalkk` for site pages and `og-vadey-loop` for blog pages.
- **Lockups carry their own mark:** Vadey Loop lockups use the loop controller, prajwalkk lockups use ∞. `npm run brand:lockups` rebuilds the clean Vadey Loop lockups, and `check:design` fails if a lockup has the other brand's mark, wordmark or title.
- No gradients, shadows, glows, outlines, stretching or rotating on marks. Clear space is at least the d-pad's height on every side.

## 6. Motion

- GSAP 3 + ScrollTrigger (`src/scripts/motion.ts`), cross-document View Transitions, and CSS for small things.
- **Every motion has an intent and plays once:** the home hero's entrance, the bill printing, the ring filling as you read, the theme spreading from its switch, and the nav mark morphing. Only loaders loop.
- **Content is simply there.** Headings, lists, cards and code never fade, slide or pop in as you scroll, and buttons never follow the pointer: that is every template's motion. One entrance on Home, one bill per post, and a single glow on highlighted code.
- **Reduced motion:** every animation goes behind `prefers-reduced-motion: no-preference` (`gsap.matchMedia`) or has a reduce fallback. The paint-on shows the finished mark, the vada ring pulses instead of spinning, the terminal prints instantly, and the cursors don't blink.
- Hover effects are for mice only (`@media (hover:hover) and (pointer:fine)`). Everything you can press gets an instant press state, so nothing sticks after a tap. The hero's buttons only fade in: nothing you might click moves while the page loads.

## 7. Layout and accessibility

- **Relative units only:** rem, em, %, ch and vw, never px in CSS, so everything follows the reader's text size. The one exception is SVG geometry.
- **Breakpoints are a closed list:** `48em` (phone layout below it), `64em` (two-column hero, pinned footer), `68.75em` (the outline rail) and `37.5em` for short windows. Write "below" as `(width<48em)`. `check:design` fails on any other.
- **WCAG 2.1 AA:** tap targets of at least 2.75rem (44px), visible focus rings, a skip link, real headings in order, alt text on every picture, and `aria-current` on the active menu item.
- **Headings:** h1 once, h2 for sections and post cards, h3 for Work projects and Resume roles.
- **The "On this page" list** is one design in two shapes: a rail from 68.75em (one axis for ring, line and dots; capped to the window and scrolls by itself) and a closed card with a chevron below it.
- **Short windows** (37.5em tall or less, including 200% zoom): neither bar is pinned.
- **Without scripts:** the hero mark shows, and the terminal prints its intro as plain text.
- **Forced colours** map the brand marks to `CanvasText`. **Print** drops bars and controls, shows everything an animation would hide, uses the light theme and writes out link addresses.
- **Pictures** are never drawn wider than their file and ship 500, 1000 and 1500px versions; add originals at least 1500px wide where you can.
- **Phones first:** there's no sideways scroll down to 320px, and on short landscape screens both bars scroll away. The one row that scrolls on its own is the section chips below 48em.
- **Scrollbar:** `scrollbar-gutter: stable`, so nothing shifts between short and long pages.
- **Footer:** the floor follows the page in a wrapped row, with the copyright line at every width. From 64em it stays pinned to the bottom, one tap target tall (`--foot`, 2.75rem), with links at `--text-s`; it never covers the end of a page, and anchored headings scroll clear of it.
- **Page titles** are the same size on every page. Section pages give the kitchen name once, in the standfirst. Tag pages are titled "Tag: android".
- **Dividers:** `--rule-strong` under a list page's header, `--rule-soft` between items.
- **Work and Resume** share one grid (`.row`): dates, or status and place, in a 10rem column on the left; one column below 48em with that line first. A project shows a status pill only until it ships. Its tools are one plain muted line, never a row of tags. Work groups projects by where they were built. A project with a link opens from anywhere in its row; one without doesn't react to a mouse. Every item title is `--text-h3`, jobs and degrees alike. Printed, a row never splits across pages.
- **About** opens with its first paragraph as the standfirst. Its text links to Prajwal's profiles, so there are no buttons for them as well. In the list of kitchen names, a section with posts links to them from anywhere in its row.
- **One post card** (`PostCard.astro`, `.card`): a ruled row on the page, like Work and Resume, never a rounded box; h3 title. The whole card opens the post (the title link covers it; the section chip stays its own link). Home uses `compact` (no cover, with the date in the same left column as Work and Resume from 48em); `/blog/`, sections and tags show the cover, beside the text from 64em and above it below.
- **Blog lists** (`/blog/`, sections, tags): an editorial header (title, standfirst, lockup at the right from 64em, above the title below), post cards, then "Fresh batches via RSS". `/blog/` and section pages have the section chips: on `/blog/` they filter in place (plain links without JavaScript), on a section page the current one is selected and the rest are links. A section gets a chip and a sitemap entry only once it has a post; until then its page offers the newest post. Tag pages end with chips for related tags; `/tags/` lists the post titles under each tag.
- **Post facts:** date and read time in muted mono, then a section chip (plain name in 600, kitchen name after it). A status pill joins them only while a post isn't finished: a label on every post says nothing. Facts are separated by commas, space or weight, never a middle dot. In cards the date has its own line.
- **A post page:** a quiet "« All posts" link, title, description, facts, a one-line bill strip (who it's written for; no strip without an `audience`), the text, then the full bill (status, audience, what it was tested with, when it was updated and the Markdown link). The generated `cover.png` stays on list cards and share previews rather than repeating the title under the post header. The closed contents card shows the reading ring.
- **Two widths in a post:** text is `--measure-prose`; the bill, code, diagrams and notes fill the column (`--post-column`).
- **The home hero** ends at its buttons and terminal. It doesn't list the site's pages again: the header does that.
- **Pictures on paper:** a picture on its own line becomes a figure, with the caption below giving author, licence and source. A tall picture floats beside its text from 64em. `<Shelf>` lines several up at one height.
- **Covers and share images:** a post’s `cover.png` (1200 by 630, also its `og:image`) is generated, never drawn by hand: `npm run cover -- <section>/<slug>`. The template is the edition’s `cover.mjs`: the Vadey Loop horizontal lockup, the title exactly as the post has it, the section’s plain and kitchen names, and the post’s own subject, on `--board`. It is drawn with the pinned Playwright, fonts from the repo and no network.
  - **The subject, not food:** the optional front-matter `coverImage` names a picture in the post’s folder. It is shown whole, never cropped, on white paper (`--slip`). Without one, the cover shows the large Vadey Loop mark (`vadey-loop-paint`) alone. A third-party photo needs a licence that allows reuse, and its credit stays on its caption in the post.
  - Everything stays inside the centre square, so square previews and the card never cut it. The renderer fails if something leaves it, or if a title can’t fit.
  - `cover.json` beside the picture records what it was made from. `npm test` fails if a finished post’s cover is stale (title, section, picture, template, colours, fonts or brand files). Commit both files; a draft’s stay untracked.
  - `publish.sh` makes the cover for a finished post that has none. A cover with any other file name (a photo) is yours and is left alone, and so is a `cover.png` that neither the generator nor git can bring back.
- **Posts drop in.** A post is a folder, `<section>/<slug>/index.md(x)`, that needs only a title, a date and a description. Lists, tags, feeds, the sitemap and older/newer links follow by themselves, and every card and page must hold up without a cover, tags or an audience, and with a very long title (`tests/visual/content/` has such posts). `check:posts` says what is wrong in plain words; it stops a build and only warns in `npm run dev`. Tags are lower-cased and hyphenated.
- **Drafts are untracked and stay that way.** The pre-commit hook refuses new files from a draft post (`scripts/check-drafts.mjs`): a committed draft is deleted from disk when that commit is dropped. No script, hook or workflow runs `git clean`, `stash`, `checkout`, `restore` or a hard reset (`npm test` checks). Don’t skip the hook with `--no-verify`.
- **Callouts** (`> [!NOTE]`, `[!TIP]`, `[!WARNING]`, `[!CAUTION]`): never a rounded card with a coloured stripe down one side, and never a tinted alert box. A note or tip sits between two rules (`--rule-strong` above, `--rule-soft` below), with no fill. A warning or caution is the painted notice: the `--surface-board` board with gold lettering and a thin painted frame inside, square-cornered (`--radius-s`). Its title is Unbounded (`--sign`), and a small mono label above it says the kind in words (Warning), so it never rests on colour alone. Links, inline code and focus rings inside a notice use the on-board tokens. One warning per section is plenty: a second one loses its force. `check:design` and `check:browser` fail on the stripe pattern (`border-left`, `border-right` or an inset shadow on a rounded, tinted box).
- **Quotes:** a plain `>` quote keeps its bar (`--border-strong`, `--stroke-3`), square and with no fill, and the words stay exactly as written. A source goes on its own line inside the quote as `<footer>— who, [where](link), when</footer>`: sans at `--text-s` in `--text-muted`, not italic. Say "me" or a name, never a username or handle.
- **Diagrams:** a diagram in a post is `<Flow>` (`src/components/Flow.astro`), never ASCII or box-drawing characters in a code block (`check:design` fails on those), never Mermaid, never a picture of text. The content is Markdown lists, so it is real text, it reads in the Markdown copy, and there is no script: a numbered list of boxes (`**Name** short note`) with `*label*` items between them for the arrows, and an optional bulleted list after it for a fork. `<Flow>` sits centred inside a full-column `--surface-raised` card (`--rule-soft` border, `--radius-l` corners, `--space-l` padding; `--space-s` on narrow phones). Machines are painted boards, and the things inside them are paper slips (the one use of paper besides the bill: it says "a smaller thing inside"); lines are borders, so print and forced colours keep them. It runs down one column and fits 320 wide. Give it a `label` that says what it shows. For anything it can't draw, make a picture and give it alt text and a caption.
- **Code blocks:** a left-aligned header bar (file name when set and a mono language label, never in capitals), an icon-only Copy button (`--tap` hit target, swapping to a tick icon when copied, showing a visible fallback if copying fails, and announcing status via an `aria-live` region), line numbers that never get copied, highlighted and diff lines, and a subtle right-edge fade that appears only while more code remains to scroll.
- **Hero terminal:** keeps a fixed height (`--term-height` on desktop, `--term-min` on narrow phones) so nothing below it moves while it types.

## 8. Writing

- **Curly apostrophes** (’) everywhere readers look. Markdown text, front matter and captions get them by themselves; type them in page code. Code and the terminal stay straight.
- **British spelling** everywhere: colour, customise, licence (noun), centre, organise.
- **Indian English** is the site's language: pages, the feed, share tags and the manifest say `en-IN`, and `check:site` requires it.
- Plain words first. Kitchen words are flavour that follows the plain name, never replaces it.
- No email address anywhere on the site.
- No ads, affiliate links, sponsorships or tip jars, ever.

## 9. Off limits without asking Prajwal

- The core layer, and this edition's palette, kitchen names and floor footer.
- The three fonts and the terminal-prompt buttons.
- The brand marks, lockups and size ladder (change them only in `src/assets/brand/`, with approval).
- URLs of existing pages and posts.
- No monetisation.

## 10. Before every pull request

1. Run one command: `npm run verify`. In order: design rules, edition tokens, build (with `astro check`, scheduled posts included), tests, built-page checks, Impeccable on the source, Impeccable on the rendered pages, the browser checks and the screenshot tests. All must pass.
   - **Rendered pages** (`check:rendered`): `impeccable detect` on the built HTML of every page `check:browser` covers and every finished post (scheduled ones too), at 390 and 1360 wide, light and dark, with motion off. A source scan can't see a tell that comes from a shared stylesheet or a variable; this can. It fails closed: no pages, a post missing from `dist/`, a page that isn't served, a detector that errors or scans nothing, or one that misses a planted side stripe all fail it.
   - **Screenshot tests** (`tests/visual/`): made-up posts, every kind of page, five widths, light and dark. If you meant to change the look, run `npm run visual:approve`, look at the changed pictures, and commit them with the change.
   - **On a fresh clone:** use the Node version in `.nvmrc`, then `npm ci` and `npx playwright install chromium` (add `--with-deps` on Linux without the system libraries).
   - **CI:** the `verify` job runs the same command on every pull request, every push to `main` and the daily build. Nothing deploys unless it passes.
   - **Also:** the pre-commit hook runs the design rules and fast tests, and Claude Code checks each edit (`.claude/settings.json`). `publish.sh` runs `verify` itself.
   - Tool versions are exact in `package.json`. Update them on purpose, and keep `impeccable` in step with `.claude/skills/impeccable`.
2. **Vet every post before it publishes.** Nothing finished goes out without a critique of its rendered page, and when vetting can't run, publishing fails.
   1. Write the post (draft, `batter`).
   2. `npm run vet -- <section>/<slug>`: makes the cover if it has none, builds the page (draft or not), runs the detector on it, takes screenshots at 390 and 1360 in both themes (`.impeccable/vet/`, untracked) and writes `vetting/<section>/<slug>.md`. The record holds a hash of the post's text and pictures (the generated cover and the `draft:` line are left out), `detector: clean` or `findings`, and `verdict: pending`.
   3. Run the Impeccable critique on the rendered page (`/impeccable critique`), covering 390 and 1360, light and dark.
   4. Fix what is real, within this file. Run `npm run vet` again until the detector is clean.
   5. Write the findings and what was done under `## Findings`, and set `verdict: pass`. The record is public: no private details.
   6. `./publish.sh`. It refuses a finished post with no record, a stale hash ("the post changed after its critique: run the critique again"), a detector that wasn't clean, or a verdict other than `pass`. `npm test` runs the same check (`scripts/vetting.mjs`), so CI, the daily build and cloud sessions can't skip it.
   A change to the post's text or pictures after step 5 means starting again from step 2. Changing `draft: true` to `false` does not. A change to the site's styles does not need a new record, because `check:rendered` and `check:browser` run on every post at every build.
3. Look at each changed page in light and dark, on a wide screen and at 390px wide, with and without reduced motion.
4. Check that new colours are tokens and pass AA, that tap targets are at least 2.75rem, and that there's no sideways scroll.
5. If you changed a rule, update this file in the same pull request.
