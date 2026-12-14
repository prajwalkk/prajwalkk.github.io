// sitemap.xml at the same address as before, with lastmod dates (the IndexNow step in the deploy compares them)
import { getPosts, getSections, getTags, href, isoDate } from '~/lib/posts';
import { site } from '~/lib/site';

export async function GET() {
  const posts = await getPosts();
  const newest = posts[0] ? isoDate(posts[0].data.updated ?? posts[0].data.date) : undefined;
  const urls: [string, string?][] = [
    ['/', newest], ['/blog/', newest], ['/work/'], ['/resume/'], ['/about/'], ['/tags/', newest],
    ...(await getSections()).map((s): [string, string?] => {
      const p = posts.find((x) => x.id.startsWith(`${s.slug}/`));
      return [`/${s.slug}/`, p && isoDate(p.data.updated ?? p.data.date)];
    }),
    ...posts.map((p): [string, string?] => [href(p), isoDate(p.data.updated ?? p.data.date)]),
    ...(await getTags()).map(([t]): [string, string?] => [`/tags/${t}/`, newest]),
  ];
  const body = urls.map(([u, m]) => `<url><loc>${new URL(u, site.url).href}</loc>${m ? `<lastmod>${m}</lastmod>` : ''}</url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
}
