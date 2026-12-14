// Every post also has a plain Markdown copy at /<section>/<slug>/index.md, for readers and AI tools.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getPosts, href, markdownCopy, type Post } from '~/lib/posts';
import { site } from '~/lib/site';

export const getStaticPaths = (async () =>
  (await getPosts()).map((post) => {
    const [section, slug] = post.id.split('/');
    return { params: { section, slug }, props: { post } };
  })) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const post = props.post as Post;
  return new Response(markdownCopy(post, new URL(href(post), site.url).href), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
