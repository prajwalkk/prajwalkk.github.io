// The 2026 cover: a painted board with the Vadey Loop lockup, the post’s title, its section and a plate.
// scripts/make-cover.mjs renders it to a 1200 by 630 PNG. Colours and fonts come from tokens.css and fonts.css.
//
// Safe zone: everything sits in the middle column, inside the centre square of the picture, so a square
// preview (WhatsApp, some chat apps) cuts only empty board. The renderer fails if anything leaves it.

// Two vadas, coconut chutney and sambar on a steel plate, seen from above
function plate() {
  const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:var(${fill})"/>`;
  const ring = (x, y, r, width, stroke, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke-width="${width}" style="stroke:var(${stroke})${extra}"/>`;
  const shadow = (x, y, r) => `<circle cx="${x}" cy="${y + 4}" r="${r}" fill="rgb(0 0 0/.22)"/>`;
  // Fixed speckle places, as [angle in degrees, distance from the middle as a share of the radius]
  const speckles = [[12, 0.72], [47, 0.55], [78, 0.8], [118, 0.62], [149, 0.78], [186, 0.58], [221, 0.76], [258, 0.6], [292, 0.82], [331, 0.56]];
  const at = (x, y, r, [deg, far]) => [(x + far * r * Math.cos((deg * Math.PI) / 180)).toFixed(1), (y + far * r * Math.sin((deg * Math.PI) / 180)).toFixed(1)];
  const vada = (x, y, r) => `<circle cx="${x}" cy="${y + 4}" r="${r * 0.63}" fill="none" stroke-width="${r * 0.74}" stroke="rgb(0 0 0/.22)"/>` +
    ring(x, y, r * 0.63, r * 0.74, '--ring-done') + ring(x, y, r * 0.63, r * 0.54, '--vada') + ring(x, y, r * 0.66, r * 0.2, '--paint', ';opacity:.55') +
    speckles.map((s, i) => dot(...at(x, y, r, s), i % 3 ? 3 : 2.2, '--board')).join('');
  const bowl = (x, y, r, fill, speck) => shadow(x, y, r) + dot(x, y, r, '--chalk') + dot(x, y, r - 5, '--chalk-dim') + dot(x, y, r - 10, fill) +
    speckles.filter((_, i) => i % 2 === 0).map((s) => dot(...at(x, y, r - 10, s), 2.6, speck)).join('');
  return `<svg class="plate" viewBox="0 0 520 200" aria-hidden="true">
    <ellipse cx="260" cy="102" rx="256" ry="96" fill="rgb(0 0 0/.3)"/>
    <ellipse cx="260" cy="97" rx="256" ry="96" style="fill:var(--chalk)"/>
    <ellipse cx="260" cy="97" rx="244" ry="85" style="fill:var(--chalk-dim)"/>
    <ellipse cx="260" cy="97" rx="234" ry="76" style="fill:var(--chalk)"/>
    ${vada(106, 98, 62)}${vada(218, 100, 62)}${bowl(332, 92, 46, '--slip', '--slip-dim')}${bowl(428, 106, 40, '--ring-dot', '--board')}
  </svg>`;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function coverHtml({ title, section, kitchen, lockup, styles }) {
  return `<!doctype html><html lang="en-IN"><meta charset="utf-8"><style>
${styles}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:75rem;height:39.375rem;overflow:hidden}
body{display:flex;justify-content:center;background:var(--board);color:var(--chalk);text-align:center}
main{width:35.625rem;height:100%;display:flex;flex-direction:column;align-items:center;padding-block:1.875rem 1.5rem;gap:1.25rem}
.lockup{flex:none}
.lockup svg{display:block;height:3.5rem;width:auto}
.words{flex:1;min-height:0;width:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:1rem}
h1{width:100%;font:700 4.25rem/1.18 var(--sign);letter-spacing:var(--track-tight);color:var(--paint);text-wrap:balance}
p{font:600 1.625rem/1.3 var(--sans);color:var(--chalk)}
p span{color:var(--chalk-dim)}
.plate{flex:none;display:block;width:27rem;height:auto}
</style><body><main>
<div class="lockup">${lockup}</div>
<div class="words"><h1>${esc(title)}</h1><p>${esc(section)} <span>· ${esc(kitchen)}</span></p></div>
${plate()}
</main></body></html>`;
}
