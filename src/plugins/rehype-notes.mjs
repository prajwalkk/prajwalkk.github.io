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
    const name = kind[0].toUpperCase() + kind.slice(1);
    const own = m[2].trim();
    // A custom title keeps the kind in words too, so a warning never depends on colour alone
    const title = own ? [el('span', { className: ['note-kind'] }, [text(name)]), text(` ${own}`)] : [text(name)];
    parent.children[i] = el('div', { className: ['note-box', `note-${kind}`], role: 'note' }, [el('p', { className: ['note-title'] }, title), ...n.children]);
    return false;
  });
}
