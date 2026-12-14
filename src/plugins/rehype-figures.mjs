// A picture on its own line becomes a figure. Its title becomes the caption:
//   ![alt](./photo.jpg "Caption, [links](https://...) work")
// The figure carries the picture's shape (--w, --h) so a <Shelf> can line several up at one height.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { imageSize } from 'image-size';
import { curl } from './curl.mjs';
import { el, inlineLinks, isBlank, walk } from './hast.mjs';

const size = (file, src) => {
  if (!file?.path || /^(https?:)?\/\//.test(src) || src.startsWith('/')) return null;
  try { return imageSize(readFileSync(resolve(dirname(file.path), decodeURI(src)))); } catch { return null; }
};

export default function rehypeFigures() {
  return (tree, file) => {
    walk(tree, (node, parent, i) => {
      if (node.type !== 'element' || node.tagName !== 'p' || !parent) return;
      const kids = node.children.filter((n) => !isBlank(n));
      if (kids.length !== 1 || kids[0].type !== 'element' || kids[0].tagName !== 'img') return;
      const img = kids[0];
      const caption = img.properties.title;
      delete img.properties.title;
      img.properties.loading = 'lazy';
      const dim = size(file, String(img.properties.src));
      const props = { className: ['photo'] };
      if (dim?.width) props.style = `--w:${dim.width};--h:${dim.height}`;
      if (dim?.height > dim?.width) props.className.push('portrait');
      parent.children[i] = el('figure', props, [img, ...(caption ? [el('figcaption', {}, inlineLinks(curl(String(caption))))] : [])]);
      return false;
    });
  };
}
