# prajwalkk brand assets (2026 Darshini edition)

The single source for logos, icons and motion. When anything here changes, update this folder and point to it. Don't copy files elsewhere and edit them there.

## Two marks, one line
| Brand | Mark | Idea |
|---|---|---|
| **prajwalkk** (the site, the person) | ∞ (`prajwalkk/infinity*`) | The loop with nothing extra. |
| **Vadey Loop** (the blog) | the loop controller (`vadey-loop/*`) | The same line, tied into a game controller. |

`lim logo_size → small = ∞`: as the Vadey Loop mark shrinks, it sheds detail until it becomes the prajwalkk ∞.

## Size ladder (Vadey Loop)
| Size | File | Notes |
|---|---|---|
| 160px and up | `vadey-loop-paint` | Signboard-painter brush: dry-brush streaks toward the stroke ends, circuit node on the stem, over-under weave |
| 128 to 160px | `vadey-loop-full-brush` | Same brush weight, no streaks |
| 64 to 128px | `vadey-loop-full` | Clean even line, buttons, weave |
| 24 to 64px | `vadey-loop-compact` | No buttons, shorter curl, solid crossing |
| under 24px | `vadey-loop-tiny` | ∞ (the same drawing as `prajwalkk/infinity`) |

prajwalkk uses `infinity-paint` at 128px and up, and `infinity` below that.

## Colourways
Every mark has three files: the default (yellow `#FFCB3D` with brass `#F0AC45` details, for red or dark backgrounds), `-light` (red `#7A2215` with burnt brass `#B8541F`, for cream `#F4D9CB` or white), and `-black` (one colour, for print or stamps).
Wordmark text is `#FBEDE2` on red and `#2A120C` on cream.

## Lockups (`lockups/`)
- `*-horizontal`: the small mark plus the name. Use it in the nav, footer and email.
- `*-stacked`: the large mark above the name. Use it on About pages, social cards and title slides. `vadey-loop-stacked-paint` uses the painted mark.
- Each lockup carries its own brand's mark. prajwalkk: `infinity` in horizontal, `infinity-paint` in stacked. Vadey Loop: `vadey-loop-compact` in horizontal (it sits at 24 to 64px), `vadey-loop-full` in stacked, `vadey-loop-paint` in stacked-paint.
- The clean Vadey Loop lockups are built from those marks and the wordmark in `vadey-loop-stacked-paint`: run `npm run brand:lockups` in the site repo after changing either. `npm run check:design` fails if a lockup's mark, wordmark or title belongs to the other brand.
- Wordmark: lowercase Unbounded, drawn as outlines. "**vadey** loop" pairs 700 with 300; "prajwalkk" is 700.

## Web and social
- `web/` is the site's icon set, built on the prajwalkk ∞. Copy it to the site root and paste `head-snippet.html` into `<head>`. The 16px favicon is drawn specially for that size.
- `social/og-*.png` are 1200×630 Open Graph cards.

## Motion (`motion/`)
- `paint-on.svg` + `paint-on.css`: the home-page reveal. A brush paints the loop, then the stem, then flicks the curl, and the buttons pop in. Add class `go` to start it. Under reduced motion it shows static. `paint-on.html` is a working demo.
- `vada-ring.svg` + `vada-ring.css`: the loading spinner (`.vl-ring`) and the 404 hero (`.vl-ring.is-404`). Under reduced motion it pulses instead of spinning.
- Header shrink: morph from controller to ∞ as the nav logo shrinks. The buttons fade between 96 and 64px, the stem and curl fade between 40 and 24px, and the shape morphs between 72 and 18px. The demo is on the logo page.

## Rules
- Clear space around a mark: at least the d-pad's height (about 1/8 of the mark's height) on every side.
- Never put the yellow version on cream or white. Use `-light`.
- No gradients, shadows, glows, outlines, stretching or rotating.
- Brush and paint versions are for large sizes only. Small sizes use the clean versions.
- All files are flat SVG paths: no live text, filters or images. Fonts are Unbounded, Inter and JetBrains Mono (SIL OFL).
