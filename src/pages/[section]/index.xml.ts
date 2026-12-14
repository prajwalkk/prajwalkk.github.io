// One feed per blog section, e.g. /gaming/index.xml
import type { APIRoute } from 'astro';
import { feed } from '~/lib/feed';
import { getPosts } from '~/lib/posts';
import { sections, site } from '~/lib/site';
export const getStaticPaths = () => sections.map((s) => ({ params: { section: s.slug }, props: { s } }));
export const GET: APIRoute = async ({ props }) => {
  const s = props.s as (typeof sections)[number];
  return feed(await getPosts(s.slug), `${site.blog}: ${s.title}`, s.about, `/${s.slug}/index.xml`);
};
