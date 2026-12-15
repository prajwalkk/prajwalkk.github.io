// The 2026 cover: a painted board with the Vadey Loop lockup, the post’s title, its section and its picture
// (`coverImage`) on white paper, or the Vadey Loop mark alone when the post has none.
// scripts/make-cover.mjs renders it to a 1200 by 630 PNG. Colours and fonts come from tokens.css and fonts.css.
//
// Safe zone: everything sits in the middle column, inside the centre square of the picture, so a square
// preview (WhatsApp, some chat apps) cuts only empty board. The renderer fails if anything leaves it.

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function coverHtml({ title, section, kitchen, lockup, picture, mark, styles }) {
  // The picture is never cropped: the paper takes its shape
  const art = picture ? `<div class="paper"><img src="${picture}" alt=""></div>` : `<div class="mark">${mark}</div>`;
  return `<!doctype html><html lang="en-IN"><meta charset="utf-8"><style>
${styles}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:75rem;height:39.375rem;overflow:hidden}
body{display:flex;justify-content:center;background:var(--board);color:var(--chalk);text-align:center}
main{width:35.625rem;height:100%;display:flex;flex-direction:column;align-items:center;padding-block:1.875rem;gap:var(--space-l)}
.lockup{flex:none}
.lockup svg{display:block;height:3.5rem;width:auto}
.words{flex:1;min-height:0;width:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:1rem}
h1{width:100%;font:700 4.25rem/1.18 var(--sign);letter-spacing:var(--track-tight);color:var(--paint);text-wrap:balance}
p{font:600 1.625rem/1.3 var(--sans);color:var(--chalk)}
p span{color:var(--chalk-dim)}
.art{flex:none;height:15rem;display:flex;justify-content:center;align-items:center}
.paper{padding:var(--space-2xs);background:var(--slip);border-radius:var(--radius-s);box-shadow:var(--elev-2)}
.paper img{display:block;height:14rem;width:auto;max-width:33rem;object-fit:contain}
.mark svg{display:block;height:13rem;width:auto}
</style><body><main>
<div class="lockup">${lockup}</div>
<div class="words"><h1>${esc(title)}</h1><p>${esc(section)} <span>· ${esc(kitchen)}</span></p></div>
<div class="art">${art}</div>
</main></body></html>`;
}
