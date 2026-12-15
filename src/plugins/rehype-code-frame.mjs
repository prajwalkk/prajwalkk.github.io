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
    const copyIcon = el('svg', { className: ['copy-icon'], viewBox: '0 0 24 24', ariaHidden: 'true' }, [
      el('rect', { x: '9', y: '9', width: '13', height: '13', rx: '2', ry: '2' }),
      el('path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }),
    ]);
    const copiedIcon = el('svg', { className: ['copied-icon'], viewBox: '0 0 24 24', ariaHidden: 'true' }, [
      el('path', { d: 'M20 6 9 17l-5-5' }),
    ]);
    const copyFail = el('span', { className: ['copy-fail'], ariaHidden: 'true' }, [text('Select and copy')]);
    const copy = el('button', { type: 'button', className: ['copy'], dataCopy: '', ariaLabel: 'Copy code', title: 'Copy code' }, [copyIcon, copiedIcon, copyFail]);
    const status = el('span', { className: ['sr'], role: 'status', ariaLive: 'polite', dataCopyStatus: '' }, []);
    parent.children[i] = el('div', { className: ['code', file ? 'has-file' : 'no-file'] }, [tab, copy, status, n]);
    return false;
  });
}
