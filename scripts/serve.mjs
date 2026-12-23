// A static server for a built site, for the checks that need a browser. A missing page is a real 404.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.json': 'application/json', '.ico': 'image/x-icon', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const STILL = `{ const real = matchMedia.bind(window); window.matchMedia = (q) => real(q.replace(/\\(prefers-reduced-motion:\\s*(\\S+?)\\)/g, (_, v) => (v === 'reduce' ? '(min-width: 0)' : '(max-width: 0)'))); }`;

/**
 * Serves `dir` on a free local port. `?theme=dark` picks the theme as a saved choice would,
 * for tools that can only open a URL. `extra` adds made-up pages: { '/path': html }.
 * `still` tells page scripts the reader asked for reduced motion, for a browser that can't be told.
 */
export async function serve(dir, extra = {}, { still = false } = {}) {
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    const send = (status, type, body) => { res.writeHead(status, { 'content-type': type }); res.end(body); };
    if (extra[url.pathname]) return send(200, 'text/html; charset=utf-8', extra[url.pathname]);
    let p = join(dir, decodeURIComponent(url.pathname));
    if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
    if (!existsSync(p)) return send(404, 'text/html', existsSync(join(dir, '404.html')) ? readFileSync(join(dir, '404.html')) : 'Not found');
    let body = readFileSync(p);
    const theme = url.searchParams.get('theme');
    if (extname(p) === '.html' && /^(light|dark)$/.test(theme ?? '')) body = body.toString().replace(/<head[^>]*>/, (head) => `${head}<script>localStorage.setItem('pref-theme','${theme}')</script>`);
    if (still && extname(p) === '.html') body = body.toString().replace(/<head[^>]*>/, (head) => `${head}<script>${STILL}</script>`);
    send(200, TYPES[extname(p)] ?? 'application/octet-stream', body);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return { base: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
