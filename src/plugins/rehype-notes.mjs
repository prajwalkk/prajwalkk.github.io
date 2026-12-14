// GitHub-style notes: a quote that starts with [!NOTE], [!TIP], [!WARNING] ...
//   > [!TIP] Optional title
//   > The text.
import { el, text, walk } from './hast.mjs';

export default function rehypeNotes() {
  return (tree) => walk(tree, (n, parent, i) => {
    if (n.type !== 'element' || n.tagName !== 'blockquote' || !parent) return;
    const p = n.children.find((c) => c.type === 'element');
    const first = p?.children?.[0];
    const m = first?.type === 'text' && first.value.match(/^\s*\[!(\w+)\][ \t]*([^\n]*)\n?/);
    if (!m) return;
    const kind = m[1].toLowerCase();
    first.value = first.value.slice(m[0].length);
    const title = m[2].trim() || kind[0].toUpperCase() + kind.slice(1);
    parent.children[i] = el('div', { className: ['note-box', `note-${kind}`], role: 'note' }, [el('p', { className: ['note-title'] }, [text(title)]), ...n.children]);
    return false;
  });
}
