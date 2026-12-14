// Copy buttons on code blocks. Copies the code only: line numbers are drawn by CSS.
document.addEventListener('click', async (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('.copy');
  const code = b?.parentElement?.querySelector('pre code');
  if (!b || !code) return;
  try { await navigator.clipboard.writeText(code.textContent ?? ''); b.textContent = 'Copied'; }
  catch { b.textContent = 'Select and copy'; }
  setTimeout(() => { b.textContent = 'Copy'; }, 1600);
});
// Long code can be scrolled sideways with the keyboard
document.querySelectorAll<HTMLElement>('.code pre').forEach((pre) => {
  if (pre.scrollWidth > pre.clientWidth) { pre.tabIndex = 0; pre.setAttribute('aria-label', 'Code, scrolls sideways'); }
});
