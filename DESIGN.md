# prajwalkk design language

The rules every change to this site follows. Read this file and `src/assets/brand/README.md` before changing anything that people see. If a change needs to break a rule, ask Prajwal first and update this file in the same pull request.

"Crisp outside, nerdy inside." The site is **prajwalkk** (Prajwal's portfolio, resume and About). Its blog is **Vadey Loop** (tech, ideas, life, opinions), and it uses the same design. Readers are engineers and gamers first, recruiters second. The tone is casual, funny and honest about what broke.

## 1. Core and editions

Like Lynn Fisher's site, the look changes once a year and everything else stays put.

| Layer | Where | Changes |
|---|---|---|
| **Core** | `src/styles/core.css`, `src/components/`, `src/pages/`, `src/lib/`, `src/scripts/` | Never per edition. It never hard-codes a colour: only edition tokens. |
| **Edition** | `src/editions/<year>-<name>/` | Swapped once a year: `tokens.css` (palette), `edition.css` (decoration), `code-theme.mjs` (code colours), `edition.ts` (flavour text). |

`src/editions/current.ts` and the `codeTheme` import in `astro.config.mjs` pick the edition. A new edition is a new folder; don't edit an old edition into a new one.

The core always contains: Work, Resume, Blog and About in the menu; posts in Markdown/MDX; RSS, sitemap and SEO; URLs that never change; the hero terminal; the jump-to menu (`/` or Ctrl+K); code blocks; the reading outline; and these rules.

### 2026 edition: Darshini

A Bangalore darshini, the small stand-and-eat tiffin place: a red-oxide floor, a painted menu board with gold lettering, a printed bill and a tiled floor footer.

- **Board** (header, hero) is red oxide with gold lettering. **Wall** (page) is a pale red-oxide wash. **Bill** (post facts) is white paper with torn zigzag edges, set in monospace. **Floor** (footer) is pinned polished tiles. **Vada ring** is the reading progress, the loader and the 404.
- Kitchen names sit *under* the plain section names: System design / The Batter, Tech escapades / Deep Fried, Gaming / Extra Chutney, Life / Horlicks. In one-line filters and tags they follow it: "Life · Horlicks". Plain names always lead.
- Status labels are long and plain: `batter` = "Batter (rough notes)", `frying` = "Frying (still in progress)", `crisp` = "Crisp (finished)".

## 2. Colour

Use tokens only (`var(--name)`), never a hex value in core code. Light and dark are designed separately, never inverted. No cool greys anywhere.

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
- **Inter** for body text and UI (`--sans`). Post text is 1.125rem (1.1875rem when wide), line-height 1.65, with a measure of about 35em.
- **JetBrains Mono** for code, the terminal, the bill and buttons (`--mono`).
- **Anek** for Kannada only (ವಡೆ). Never for Latin text.

No other fonts. Don't bring back Atkinson Hyperlegible or Anek Latin.

## 4. Buttons and links

Buttons are terminal prompts: `> see-my-work _`. They are lowercase kebab-case in mono, with a `>` before and a `_` cursor after. The cursor blinks three times, then stops (it blinks on hover with a mouse). They are square-cornered (0.25rem), never pill-shaped or rounded. The class is `.cta`. The header's `$ cd` trigger is drawn as a keycap with a `/` key hint. Filters and small tags (`/blog/`) are square-cornered chips too, never pill-shaped. Links in text are underlined. Links to other sites open in a new tab (a rehype plugin does this).

## 5. Brand

`src/assets/brand/` is the **single source** for every logo, lockup, icon, social card and brand animation. Its `README.md` is the spec. Follow it, and change files there, never in copies.

- **prajwalkk** (the site, the person) uses the ∞ mark. **Vadey Loop** (the blog) uses the loop controller.
- **Vadey Loop size ladder:** `vadey-loop-paint` at 160px and up, `vadey-loop-full-brush` from 128 to 160px, `vadey-loop-full` from 64 to 128px, `vadey-loop-compact` from 24 to 64px, and ∞ below 24px. Brush and paint versions are for large sizes only.
- **Colourways:** use yellow `#FFCB3D` with brass `#F0AC45` on red or dark, and `-light` (red `#7A2215` with burnt brass `#B8541F`) on cream or white. Never put yellow on cream. The wordmark is `#FBEDE2` on red and `#2A120C` on cream.
- **Use it, don't redraw it:** inline marks with `<BrandSvg svg={brand.…} />` from `src/lib/brand.ts`, which maps the kit's colours to theme variables. Web icons and social cards are served from the kit by `src/integrations/brand-files.mjs`. Don't copy brand files into `public/`.
- **Placement:** the home hero shows the painted mark with the paint-on reveal. The nav shows the mark that morphs into ∞ as you scroll (thresholds are in `src/lib/logo.ts` and match the brand README). Blog list pages (`/blog/`, sections, tags) put the Vadey Loop horizontal lockup beside their heading (above it on tablets and phones), linked to `/blog/`; there is no separate blog bar. About uses the prajwalkk stacked lockup, and the footer uses the prajwalkk horizontal lockup. The loader and 404 use the vada ring. Share cards are `og-prajwalkk` for site pages and `og-vadey-loop` for blog pages.
- **Lockups carry their own mark:** Vadey Loop lockups use the loop controller, prajwalkk lockups use ∞. `npm run brand:lockups` rebuilds the clean Vadey Loop lockups, and `check:design` fails if a lockup has the other brand's mark, wordmark or title.
- No gradients, shadows, glows, outlines, stretching or rotating on marks. Clear space is at least the d-pad's height on every side.

## 6. Motion

- GSAP 3 + ScrollTrigger (`src/scripts/motion.ts`), cross-document View Transitions, and CSS for small things.
- **Every motion has an intent and plays once:** entrances, the bill printing, the ring filling as you read, the theme spreading from its switch, and the nav mark morphing. Only loaders loop.
- **Reduced motion:** every animation goes behind `prefers-reduced-motion: no-preference` (`gsap.matchMedia`) or has a reduce fallback. The paint-on shows the finished mark, the vada ring pulses instead of spinning, the terminal prints instantly, and the cursors don't blink.
- Hover effects are for mice only (`@media (hover:hover) and (pointer:fine)`). Taps get an instant press state, so nothing sticks after a tap.

## 7. Layout and accessibility

- **Relative units only:** rem, em, %, ch and vw, never px in CSS, so everything follows the reader's text size. The one exception is SVG geometry.
- **WCAG 2.1 AA:** tap targets of at least 2.75rem (44px), visible focus rings, a skip link, real headings in order, alt text on every picture, and `aria-current` on the active menu item.
- **Phones first:** a post starts near the top of the first screen, there's no sideways scroll down to 320px, and on short landscape screens both bars scroll away.
- **Blog lists** (`/blog/`, sections, tags): an editorial header (title, standfirst, lockup), rows, then "Fresh batches via RSS". `/blog/` and section pages have the section chips: on `/blog/` they filter in place (plain links without JavaScript), on a section page the current one is selected and the rest are links. Only `/blog/` shows the newest post as a lead card on `--entry` with its cover.
- **Post facts** sit in one wrapping line, in rows and under a post's description: date and read time in muted mono, then section and status chips. The home page's latest posts use the same rows. A post page keeps the bill below (status, who it's written for, what it was tested with, when it was updated and the Markdown link; not the date or read time again), and a quiet "« All posts" link above its title.
- **Pictures on paper:** a picture on its own line becomes a figure, with the caption below giving author, licence and source. `<Shelf>` lines several up at one height.
- **Code blocks:** a file tab (`title="…"`), the language, line numbers that never get copied, highlighted and diff lines, and a Copy button.

## 8. Writing

- **British spelling** everywhere: colour, customise, licence (noun), centre, organise.
- **Indian English** is the site's language: pages, the feed, share tags and the manifest say `en-IN`, and `check:site` requires it.
- Plain words first. Kitchen words are flavour that follows the plain name, never replaces it.
- No email address anywhere on the site.
- No ads, affiliate links, sponsorships or tip jars, ever.

## 9. Off limits without asking Prajwal

- The core layer, and this edition's palette, kitchen names and pinned floor footer.
- The three fonts and the terminal-prompt buttons.
- The brand marks, lockups and size ladder (change them only in `src/assets/brand/`, with approval).
- URLs of existing pages and posts.
- No monetisation.

## 10. Before every pull request

1. Run one command: `npm run verify`. In order: design rules, build (with `astro check`, scheduled posts included), tests, built-page checks, Impeccable and the browser checks. All must pass.
   - **On a fresh clone:** use the Node version in `.nvmrc`, then `npm ci` and `npx playwright install chromium` (add `--with-deps` on Linux without the system libraries).
   - **CI:** the `verify` job runs the same command on every pull request, every push to `main` and the daily build. Nothing deploys unless it passes.
   - **Also:** the pre-commit hook runs the design rules and fast tests, and Claude Code checks each edit (`.claude/settings.json`). `publish.sh` runs `verify` itself.
   - Tool versions are exact in `package.json`. Update them on purpose, and keep `impeccable` in step with `.claude/skills/impeccable`.
2. Look at each changed page in light and dark, on a wide screen and at 390px wide, with and without reduced motion.
3. Check that new colours are tokens and pass AA, that tap targets are at least 2.75rem, and that there's no sideways scroll.
4. If you changed a rule, update this file in the same pull request.
