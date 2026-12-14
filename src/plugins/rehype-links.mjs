// Links to other sites open in a new tab. Links inside the site stay in this one.
import { walk } from './hast.mjs';

export default function rehypeLinks({ site }) {
  const home = new URL(site).host;
  return (tree) => walk(tree, (n) => {
    if (n.type !== 'element' || n.tagName !== 'a') return;
    const href = String(n.properties.href ?? '');
    if (!/^https?:\/\//.test(href) || new URL(href).host === home) return;
    n.properties.target = '_blank';
    n.properties.rel = ['noopener'];
  });
}
