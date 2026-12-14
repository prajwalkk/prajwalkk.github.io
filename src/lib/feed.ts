import rss from '@astrojs/rss';
import mdxRenderer from '@astrojs/mdx/server.js';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { render } from 'astro:content';
import { type Post, href, section } from './posts';
import { site } from './site';

// Full posts in the feed, with links and pictures made absolute so feed readers can show them
export async function feed(posts: Post[], title: string, description: string, self: string) {
  const container = await AstroContainer.create();
  container.addServerRenderer({ name: 'astro:jsx', renderer: mdxRenderer });
  const items = [];
  for (const p of posts) {
    const { Content } = await render(p);
    const html = (await container.renderToString(Content))
      .replace(/(src|href)="\/(?!\/)/g, `$1="${site.url}/`)
      .replace(/<button[^>]*class="copy"[^>]*>.*?<\/button>/g, '')
      .replace(/ (srcset|sizes)="[^"]*"/g, '');
    items.push({
      title: p.data.title, link: href(p), pubDate: p.data.date, description: p.data.description,
      categories: [section(p)?.title ?? '', ...p.data.tags].filter(Boolean), content: html,
    });
  }
  return rss({
    title, description, site: site.url, items,
    customData: `<language>en-in</language><atom:link href="${new URL(self, site.url).href}" rel="self" type="application/rss+xml"/>`,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
  });
}
