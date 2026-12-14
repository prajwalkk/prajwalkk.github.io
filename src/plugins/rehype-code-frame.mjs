// Wraps each highlighted code block in a frame: a tab with the file name and language, and a Copy button.
// Line numbers come from CSS, so they never get copied.
import { el, text, walk } from './hast.mjs';

const plain = new Set(['plaintext', 'text', 'txt', 'ansi']);

export default function rehypeCodeFrame() {
  return (tree) => walk(tree, (n, parent, i) => {
    if (n.type !== 'element' || n.tagName !== 'pre' || !parent || !('data-lang' in n.properties || 'dataLang' in n.properties)) return;
    const prop = (k) => n.properties[`data-${k}`] ?? n.properties[`data${k[0].toUpperCase()}${k.slice(1)}`];
    const lang = String(prop('lang') ?? '');
    const file = prop('file') ? String(prop('file')) : '';
    const tab = el('div', { className: ['code-tab'] }, [
      el('span', { className: ['code-file'] }, file ? [text(file)] : []),
      el('span', { className: ['code-lang'] }, plain.has(lang) ? [] : [text(lang)]),
    ]);
    const copy = el('button', { type: 'button', className: ['copy'], dataCopy: '' }, [text('Copy')]);
    parent.children[i] = el('div', { className: ['code', file ? 'has-file' : 'no-file'] }, [tab, copy, n]);
    return false;
  });
}
