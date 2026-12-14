// lim logo_size -> small = ∞
// The nav mark shrinks as you scroll down, shedding the buttons, then the stem and curl,
// and settles into an infinity sign. Back at the top it is the controller again. Off with reduced motion.
import { CURL, CURL_SHORT, INF, LOOP, stage } from '~/lib/logo';

const svg = document.getElementById('mark') as SVGSVGElement | null;
const BIG = 56, SMALL = 20, RANGE = 220; // px of width, and px of scroll over which it shrinks
const N = 240;

if (svg && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const NS = 'http://www.w3.org/2000/svg';
  const scratch = document.createElementNS(NS, 'svg');
  scratch.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
  scratch.setAttribute('aria-hidden', 'true');
  document.body.append(scratch);
  const sample = (d: string) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d); scratch.append(p);
    const len = p.getTotalLength(), pts: [number, number][] = [];
    for (let i = 0; i < N; i++) { const q = p.getPointAtLength((len * i) / N); pts.push([q.x, q.y]); }
    return pts;
  };
  const A = sample(LOOP), B = sample(INF);
  scratch.remove();

  const loop = svg.querySelector<SVGPathElement>('.m-loop')!;
  const stem = svg.querySelector<SVGGElement>('.m-stem')!;
  const curl = svg.querySelector<SVGPathElement>('.m-curl')!;
  const btns = svg.querySelector<SVGGElement>('.m-btns')!;
  let last = -1, queued = false;

  const draw = () => {
    queued = false;
    const size = Math.round((BIG - (BIG - SMALL) * Math.min(1, Math.max(0, scrollY / RANGE))) * 2) / 2;
    if (size === last) return;
    last = size;
    const s = stage(size);
    svg.style.width = `${size / 16}rem`;
    loop.setAttribute('d', s.morph === 0 ? LOOP : 'M' + A.map((a, i) => `${(a[0] + (B[i][0] - a[0]) * s.morph).toFixed(1)} ${(a[1] + (B[i][1] - a[1]) * s.morph).toFixed(1)}`).join('L') + 'Z');
    for (const el of [loop, stem]) el.setAttribute('stroke-width', s.stroke.toFixed(1));
    stem.setAttribute('opacity', String(1 - s.stem));
    curl.setAttribute('d', size < 64 ? CURL_SHORT : CURL);
    btns.setAttribute('opacity', String(1 - s.buttons));
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
  draw();
}
