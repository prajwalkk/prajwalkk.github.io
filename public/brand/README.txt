Vadey Loop logo kit (refresh of the loop-controller mark, December 2026)

MASTERS (strokes outlined to filled shapes, so they scale and cut cleanly)
  vadey-loop-full-brush  128px and up (hero, About, social cards). Tapered broad-pen strokes, circuit node on the stem.
  vadey-loop-full      64 to 128px. Has the d-pad and buttons.
  vadey-loop-compact   24 to 64px, nav bar. No buttons, shorter curl, heavier line.
  vadey-loop-tiny      Below 24px. A clean infinity sign: lim logo_size -> 16px = ∞.
  Each comes in three colourways: default (yellow #FFCB3D + brass #F0AC45, for red or dark backgrounds),
  -light (red #7A2215 + burnt brass #B8541F, for cream, drawn 6% heavier), and -black (one colour).

COLOURS
  Paint yellow #FFCB3D · Brass #F0AC45 · Board red #7A2215 · Burnt brass #B8541F · Cream #F4D9CB

RULES
  Clear space: at least the height of the d-pad (about 1/8 of the mark's height) on every side.
  Minimum size: full 64px, compact 24px, tiny 16px.
  Don't put the yellow version on cream or white. Use -light instead.
  Don't stretch, rotate, recolour outside the palette, or add shadows or glows.

WEB
  Copy web/* to the site root and paste head-snippet.html into <head>.
  favicon.ico holds hand-picked 16 (tiny), 32 and 48 (compact) renders.

LOADER AND 404
  loader/vada-ring.svg (and -light) is the loading spinner and the 404 hero. Spin it with CSS
  (rotate 360deg, about 1.1s eased). Under prefers-reduced-motion, pulse the opacity instead of spinning.

MORPH
  The logo page has a live demo morphing controller -> infinity as size drops (buttons fade 96->64px,
  stem and curl fade 40->24px, shape morphs 72->18px). The site can run it on the nav logo when the header shrinks.
