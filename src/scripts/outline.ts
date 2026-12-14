// A post's outline: a commit graph of its headings. The section being read is a vada ring,
// and the big ring fills ("fries") as you read.
import { edition } from '~/editions/current';

const text = document.querySelector<HTMLElement>('.text');
const fry = document.getElementById('fry');
const label = document.getElementById('fried');
const heads = [...document.querySelectorAll<HTMLElement>('.text h2[id]')];
const links = [...document.querySelectorAll<HTMLAnchorElement>('#graph a')];
let queued = false;

const update = () => {
  queued = false;
  if (!text || !fry || !label) return;
  const box = text.getBoundingClientRect();
  const done = Math.round(Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight * 0.6))) * 100);
  fry.style.setProperty('--done', String(done));
  label.textContent = edition.ring(done);
  const line = parseFloat(getComputedStyle(document.documentElement).fontSize) * 7;
  let cur = -1;
  heads.forEach((h, i) => { if (h.getBoundingClientRect().top < line) cur = i; });
  links.forEach((a, i) => {
    a.parentElement?.classList.toggle('open', i === cur);
    a.parentElement?.classList.toggle('read', i < cur);
    if (i === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
  });
};
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
update();
