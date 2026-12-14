// A post's outline: a commit graph of its headings. The section being read is a vada ring,
// and the big ring fills ("fries") as you read.
import { edition } from '~/editions/current';

const text = document.querySelector<HTMLElement>('.text');
const rings = [...document.querySelectorAll<HTMLElement>('.fry')];
const labels = [...document.querySelectorAll<HTMLElement>('.fried')];
const heads = [...document.querySelectorAll<HTMLElement>('.text h2[id]')];
// The same headings twice: the rail on wide screens, the closed card on narrow ones
const lists = [...document.querySelectorAll('#graph, .toc ul')].map((ul) => [...ul.querySelectorAll<HTMLAnchorElement>('a')]);
const rail = document.querySelector<HTMLElement>('.outline');
let open = -1;
let queued = false;

const update = () => {
  queued = false;
  if (!text) return;
  const box = text.getBoundingClientRect();
  const done = Math.round(Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight * 0.6))) * 100);
  rings.forEach((r) => r.style.setProperty('--done', String(done)));
  labels.forEach((l) => { l.textContent = edition.ring(done); });
  const line = parseFloat(getComputedStyle(document.documentElement).fontSize) * 7;
  let cur = -1;
  heads.forEach((h, i) => { if (h.getBoundingClientRect().top < line) cur = i; });
  lists.forEach((links) => links.forEach((a, i) => {
    a.parentElement?.classList.toggle('open', i === cur);
    a.parentElement?.classList.toggle('read', i < cur);
    if (i === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
  }));
  // A long rail scrolls on its own: keep the open heading in it, without moving the page
  const item = lists[0]?.[cur];
  if (cur !== open && rail && item) {
    const i = item.getBoundingClientRect(), r = rail.getBoundingClientRect();
    if (i.bottom > r.bottom) rail.scrollTop += i.bottom - r.bottom;
    else if (i.top < r.top) rail.scrollTop -= r.top - i.top;
  }
  open = cur;
};
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
update();
