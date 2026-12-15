// Draws the fixture pictures (flat shapes, no photos). Run once; the PNGs are committed.
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const dir = fileURLToPath(new URL('content/blog/tech-escapades/fixture-post/', import.meta.url));
for (const [name, w, h] of [['cover', 1200, 630], ['wide', 1500, 1000], ['tall', 600, 900]]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#777"/><circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) / 3}" fill="#ccc"/></svg>`;
  await sharp(Buffer.from(svg)).png({ palette: true }).toFile(`${dir}${name}.png`);
}
