# Vadey Loop: working rules for AI agents

For every agent that works in this repo (Claude Code, OpenCode, Codex, Copilot; local or cloud). This file is public and tracked: keep it free of personal details. Claude Code also reads `DESIGN.md` through `CLAUDE.md`; any other agent should read `DESIGN.md` and `src/assets/brand/README.md` before changing anything people see.

Prajwal's site: **prajwalkk** (portfolio, resume, About) and its blog, **Vadey Loop**. Built with Astro (Vue islands, GSAP). Live at https://prajwalkk.github.io/ (repo `prajwalkk/prajwalkk.github.io`, branch `main`).

`PRODUCT.md` (tracked) holds the audience and voice context: read it before writing or editing copy.

## Run it
- Node comes from nvm: in a fresh shell run `source ~/.nvm/nvm.sh && nvm use` first (version in `.nvmrc`, the same one CI uses).
- Preview: `npm run dev` (http://localhost:4321, drafts and future-dated posts included).
- Check: `npm run verify` runs the design rules, build, tests, built-page checks, Impeccable and browser checks. All must pass; `check:browser` prints a line starting `Browser:` and ending `OK`.
- GitHub Actions (`.github/workflows/pages.yml`) builds and deploys every push to `main`, and every morning so future-dated posts go live on their date.
- Only publish or push when Prajwal asks. Going public is hard to undo.

## Git and pull requests
- Site changes (anything that isn't a post): branch from `main`, run `npm run verify`, push the branch, open a pull request. Never push to or merge into `main` yourself; Prajwal merges.
- Commit author email is the GitHub no-reply address `19802998+prajwalkk@users.noreply.github.com`. Keep it that way; never use or write any other email.
- Stage files by name. Never run `git clean`, `git stash -u`, a hard reset or `--no-verify`: drafts are untracked and would be lost.
- Local-only files (`notes/`, `incoming/`, `CLAUDE.local.md`, most of `.claude/`) are git-ignored. Never commit them.

## Design
- Rules: `DESIGN.md` and `src/assets/brand/README.md`. 2026 edition **Darshini**: red-oxide board and floor, gold lettering, pale red-oxide wall, paper bill for post facts, vada ring for reading progress.
- Use the edition's tokens only: never a hard-coded colour, size, space or time. Don't invent sizes; add a token and say why.
- Relative units only: `rem` for sizes and spacing, `em` for breakpoints and things that follow text size, `%`/`fr`/`ch` for layout. No `px` in CSS (SVG viewBox numbers are fine).
- Core (`src/styles/core.css`, `src/components/`, `src/pages/`, `src/lib/`, `src/scripts/`) is off limits without asking. The yearly look lives in `src/editions/2026-darshini/`. Brand files change only in `src/assets/brand/`, with approval.
- Section names lead; kitchen nicknames (The Batter, Deep Fried, Extra Chutney, Horlicks) always follow a plain name. Pages and feeds say `en-IN`.
- After UI edits the Impeccable detector must be clean (`npm run check:impeccable`, part of `verify`).
- No ASCII diagrams in code blocks: use `<Flow>` (DESIGN.md §7). Callouts are rules (note, tip) or the painted notice (warning), never a card with a coloured side stripe.

## Posts
Claude Code: use the `vadey-post` skill. Other agents: follow this section.
- Each post is a folder: `src/content/blog/<section>/<slug>/index.mdx` (or `.md`) with its pictures beside it. Start one with `npm run new -- <section> "Title"` (blocks to copy are in `templates/post.mdx`); the schema is `src/content.config.ts`. The URL is `/<section>/<slug>/`.
- Sections: `system-design` (Prajwal's own notes; never draft these unless he asks), `tech-escapades` (builds, breakages, fixes), `gaming`, `life` (travel, memories, yapping).
- Front matter: `title`, `date`, `draft`, `description` (one sentence), `tags`, `status` (`batter`, `frying` or `crisp`; always set it), optional `audience`, `tested` (list of `{ name, value }`), `updated`, `cover` (`./cover.png`, 1200 by 630) with `coverAlt`, `comments`.
- New posts start with `draft: true` and `status: batter`. A post is `crisp` only when Prajwal says it is finished.
- Drafts stay local: untracked, out of every commit and pull request.
- A picture on its own line becomes a figure: `![What it shows](./photo.jpg "Caption")`. `<Shelf>` puts several side by side. `> [!NOTE]`, `> [!TIP]` and `> [!WARNING]` make note boxes.
- Gaps for Prajwal's own words: `[OWNER: question]`. `publish.sh` refuses to publish while any remain.

### Workflow: draft to published
1. Write the post as a draft (`draft: true`, `status: batter`).
2. `npm run vet -- <section>/<slug>`: builds, runs the detector, takes screenshots, writes `vetting/<section>/<slug>.md`.
3. Run the Impeccable critique of the rendered page at 390 and 1360 wide, light and dark.
4. Fix what is real; re-run vet until the detector is clean.
5. Write the findings in the record and set `verdict: pass`. The record is public, so nothing private goes in it. If the post changes afterwards, the hash no longer matches: start again from step 2.
6. `./publish.sh "message"` from `main` only (it refuses anywhere else). It runs the full `npm run verify`, refuses leftover `[OWNER`/`TODO` notes and a finished post without a passing record, leaves drafts out, commits and pushes to `main`. `./publish.sh --dry-run "message"` shows what would happen without committing. Run it only when Prajwal asks.

## Voice and spelling
- Prajwal's voice: casual, funny, honest about what broke. Keep his jokes and slang (lol, Pssh, hella, :P).
- Indian English with British spelling: customise, colour, favourite, centre, travelled. No stretched words ("huge", not "huuuuge").
- Quotes stay exactly as written, typos included.
- Text he has vetted: change only what he asks. Unvetted text: tidy it, run the `humanizer` skill if available, then show him.
- Fact-check claims (dates, versions, model names) and tell him what you changed and why.
- Technical posts only cover things he actually did, with versions and exact commands. No made-up details or feelings.

## Privacy and content rules (always)
- No ads, sponsorships, affiliate links, paid posts, paid subscriptions, tip jars, free products for reviews, or any other monetisation.
- No secrets, keys, usernames, hostnames, IPs, serials, device IDs, bank or money details.
- Nothing internal or confidential about any employer.
- No personal details beyond what the published site already shows, and nothing that pins down where Prajwal lives. Never write Prajwal's private email address, or any email, in a post, a page, a commit or a file.
- Photos: strip metadata (location, device) before adding them. Check screenshots for notifications, clocks, cities and personal widgets.
- Other people: only what Prajwal says they are OK with.
- Third-party photos need a caption with the author, licence and source link.
