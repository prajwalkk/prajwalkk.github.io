# prajwalkk.github.io

Prajwal's site: portfolio, resume, and **Vadey Loop**, the blog. Built with [Astro](https://astro.build/), Vue islands and GSAP, published to GitHub Pages and ready for nginx on a Raspberry Pi.

```sh
npm install
npm run dev        # http://localhost:4321, drafts included
npm run build      # type check + static build into dist/
./publish.sh "Add the Pi-hole post"   # build, leave drafts out, commit and push
```

## Writing a post

Copy `templates/post.mdx` to `src/content/blog/<section>/<slug>/index.mdx` and put its pictures in the same folder. Sections: `system-design`, `tech-escapades`, `gaming`, `life`. The URL is `/<section>/<slug>/`.

- A picture on its own line becomes a figure; the text in quotes is the caption, and links work in it.
- `<Shelf>` lines up several pictures at one height.
- Code blocks: `title="file.py"` names the tab, `{3}` or `// [!code highlight]` highlights a line, `// [!code ++]` and `// [!code --]` mark changes.
- `> [!NOTE]`, `> [!TIP]` and `> [!WARNING]` make note boxes.
- `status` is `batter`, `frying` or `crisp`. Drafts and future-dated posts stay off the live site; a daily build publishes them on their date.

Every post also gets a plain Markdown copy (`/<section>/<slug>/index.md`), and there are RSS feeds for the whole blog (`/index.xml`) and each section (`/<section>/index.xml`), plus `/sitemap.xml`. URLs match the old Hugo site.

## Yearly editions

Like Lynn Fisher's site, the look changes once a year and everything else stays put.

- **Core** (`src/styles/core.css`, `src/components`, `src/pages`): structure, menu, Markdown, feeds, SEO, terminal, jump-to menu (`/` or Ctrl+K), code blocks, outline, house rules.
- **Edition** (`src/editions/<year>-<name>/`): `tokens.css` (palette), `edition.css` (decoration), `code-theme.mjs` (code colours) and `edition.ts` (kitchen names, status labels, 404 and About wording).

2026 is **Darshini**: red oxide, sign-painter gold, the printed bill and a tiled floor. For 2027, copy the folder, change it, and point `src/editions/current.ts` and the `codeTheme` import in `astro.config.mjs` at it.

House rules: rem units, WCAG AA contrast, 2.75rem tap targets, visible focus, hover for mice only, nothing loops for ever, and all motion turns off with reduced motion. British spelling. No email address on the site, and no ads.

## Logo

The loop-controller mark comes in four masters in `public/brand/`: full-brush (128px and up: hero, About, social card), full (64 to 128px), compact (24 to 64px) and tiny, a clean ∞ for anything under 24px. Use the `-light` versions on cream, never the yellow ones. In the header, `src/scripts/logo-morph.ts` shrinks the mark as you scroll and morphs it into ∞ (lim logo_size → small = ∞); thresholds are in `src/lib/logo.ts`. Lockups (`<Lockup>`): horizontal in the blog bar, stacked on About. The vada ring (`<VadaRing>`) is the loading spinner and the 404 hero; it pulses instead of spinning with reduced motion.

## Deploying

`.github/workflows/pages.yml` builds on every push to `main` and every morning, publishes to GitHub Pages and pings IndexNow. Pull requests get a build check only. To also copy each build to the Pi, see `deploy/README.md`.
