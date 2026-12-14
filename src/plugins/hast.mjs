// Tiny helpers for walking HTML trees in the rehype plugins
export const walk = (node, fn, parent = null, index = 0) => {
  if (fn(node, parent, index) === false) return;
  if (node.children) for (let i = 0; i < node.children.length; i++) walk(node.children[i], fn, node, i);
};
export const el = (tagName, properties = {}, children = []) => ({ type: 'element', tagName, properties, children });
export const text = (value) => ({ type: 'text', value });
export const isBlank = (n) => n.type === 'text' && !n.value.trim();
export const hasClass = (n, c) => [].concat(n.properties?.className ?? []).includes(c);

// Turns "Photo: X, [via Wikimedia](https://...)." into text and links
export const inlineLinks = (s) => {
  const out = [];
  let last = 0;
  for (const m of s.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    if (m.index > last) out.push(text(s.slice(last, m.index)));
    out.push(el('a', { href: m[2] }, [text(m[1])]));
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(text(s.slice(last)));
  return out;
};
