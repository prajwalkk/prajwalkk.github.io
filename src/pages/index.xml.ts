// The main feed, at the same address as on the old Hugo site
import { feed } from '~/lib/feed';
import { getPosts } from '~/lib/posts';
import { site } from '~/lib/site';
export const GET = async () => feed(await getPosts(), site.blog, site.blogDescription, '/index.xml');
