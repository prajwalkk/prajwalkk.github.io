// Copy buttons on code blocks. Copies the code only: line numbers are drawn by CSS.
const timers = new WeakMap<HTMLButtonElement, number>();
document.addEventListener('click', async (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('.copy');
  const frame = b?.parentElement;
  const code = frame?.querySelector('pre code');
  if (!b || !frame || !code) return;
  const status = frame.querySelector<HTMLElement>('[data-copy-status]');
  clearTimeout(timers.get(b));
  let ok = false;
  try {
    await navigator.clipboard.writeText(code.textContent ?? '');
    ok = true;
    b.dataset.copied = '';
    delete b.dataset.copyError;
    b.setAttribute('aria-label', 'Copied');
    b.title = 'Copied';
    if (status) status.textContent = 'Copied';
  } catch {
    delete b.dataset.copied;
    b.dataset.copyError = '';
    b.setAttribute('aria-label', 'Couldn’t copy: select the code and copy it');
    b.title = 'Select and copy';
    if (status) status.textContent = 'Couldn’t copy: select the code and copy it';
  }
  timers.set(b, window.setTimeout(() => {
    delete b.dataset.copied;
    delete b.dataset.copyError;
    b.setAttribute('aria-label', 'Copy code');
    b.title = 'Copy code';
    if (status) status.textContent = '';
  }, ok ? 1600 : 2600));
});
// Long code can be scrolled sideways with the keyboard, and shows a right-edge fade only while more remains
const syncScroll = (pre: HTMLElement) => {
  const frame = pre.parentElement;
  if (!frame) return;
  const overflows = pre.scrollWidth > pre.clientWidth + 1;
  if (overflows) {
    pre.tabIndex = 0;
    pre.setAttribute('aria-label', 'Code, scrolls sideways');
  } else {
    pre.removeAttribute('tabindex');
    pre.removeAttribute('aria-label');
  }
  frame.classList.toggle('has-more', overflows && pre.scrollLeft + pre.clientWidth < pre.scrollWidth - 1);
};
const pres = [...document.querySelectorAll<HTMLElement>('.code pre')];
for (const pre of pres) {
  syncScroll(pre);
  pre.addEventListener('scroll', () => syncScroll(pre), { passive: true });
}
addEventListener('resize', () => pres.forEach(syncScroll), { passive: true });
