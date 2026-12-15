// The light/dark switch. With View Transitions, the new theme spreads out in a circle from the button.
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const flip = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('pref-theme', root.dataset.theme);
};

export function toggleTheme(from?: Element | null) {
  if (!document.startViewTransition || calm.matches) return flip();
  const r = (from ?? document.getElementById('toggle'))?.getBoundingClientRect();
  if (r) {
    root.style.setProperty('--vx', `${r.left + r.width / 2}px`);
    root.style.setProperty('--vy', `${r.top + r.height / 2}px`);
  }
  root.classList.add('vt');
  const t = document.startViewTransition(flip);
  t.ready.catch(() => {});
  t.finished.catch(() => {}).finally(() => root.classList.remove('vt'));
}

document.getElementById('toggle')?.addEventListener('click', (e) => toggleTheme(e.currentTarget as Element));
// While the circle spreads, the page is a picture and a press lands on the page itself: it would drop focus and select the word underneath ("Work"). Click events still fire.
addEventListener('mousedown', (e) => { if (root.classList.contains('vt')) e.preventDefault(); });
addEventListener('vl:theme', () => toggleTheme());

// Paper is white, so print in the light theme and switch back afterwards
let before: string | undefined;
addEventListener('beforeprint', () => { before = document.documentElement.dataset.theme; document.documentElement.dataset.theme = 'light'; });
addEventListener('afterprint', () => { if (before) document.documentElement.dataset.theme = before; });
