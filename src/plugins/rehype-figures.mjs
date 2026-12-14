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
      if (dim?.width) {
        // Drawn width in rem at most (core.css): the text column, the file itself, or 26.25rem tall
        const drawn = Math.round(Math.min(46, dim.width / 16, (dim.width / dim.height) * 26.25) * 10) / 10;
        img.properties.widths = [500, 1000, 1500].filter((w) => w < dim.width).concat(Math.min(dim.width, 1500));
        img.properties.sizes = `(max-width: 37.5em) 100vw, (min-width: 120em) ${Math.round((drawn / 120) * 100)}vw, ${drawn}rem`;
      }
      parent.children[i] = el('figure', props, [img, ...(caption ? [el('figcaption', {}, inlineLinks(curl(String(caption))))] : [])]);
      return false;
    });
  };
}
