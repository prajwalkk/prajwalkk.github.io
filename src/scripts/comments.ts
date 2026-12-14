// Comments under posts are GitHub Discussions in the site's repository (giscus.app). They load lazily
// and follow the site's light/dark switch.
const box = document.querySelector<HTMLElement>('.giscus');
const theme = () => (document.documentElement.dataset.theme === 'dark' ? 'noborder_dark' : 'noborder_light');
if (box) {
  const s = document.createElement('script');
  const d = box.dataset;
  Object.entries({
    src: 'https://giscus.app/client.js', 'data-repo': d.repo!, 'data-repo-id': d.repoId!, 'data-category': d.category!,
    'data-category-id': d.categoryId!, 'data-mapping': 'pathname', 'data-strict': '1', 'data-reactions-enabled': '1',
    'data-emit-metadata': '0', 'data-input-position': 'top', 'data-theme': theme(), 'data-lang': 'en', 'data-loading': 'lazy',
    crossorigin: 'anonymous', async: '',
  }).forEach(([k, v]) => s.setAttribute(k, v));
  box.after(s);
  new MutationObserver(() => {
    document.querySelector<HTMLIFrameElement>('iframe.giscus-frame')?.contentWindow?.postMessage({ giscus: { setConfig: { theme: theme() } } }, 'https://giscus.app');
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
