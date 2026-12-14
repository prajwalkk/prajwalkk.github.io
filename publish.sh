#!/usr/bin/env bash
# Publishes finished posts: checks the site builds, leaves drafts out, commits and pushes.
# GitHub then rebuilds the site. Usage: ./publish.sh "Add the Pi-hole post"
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$HOME/.local/bin:$PATH"   
msg=${1:-"Update the blog"}

npm run check:design --silent
npm run build --silent
npm test --silent
npm run check:site --silent

# Finished posts must not have leftover notes
left=$(grep -rlE '\[OWNER|TODO' src/content --include='*.md*' | xargs -r grep -LE '^draft: *true' || true)
if [ -n "$left" ]; then echo "Leftover [OWNER or TODO notes in:"; echo "$left"; exit 1; fi

git add -A
# Drafts stay on this PC: unstage each draft, with its whole folder if it is a page bundle
{ grep -rlE '^draft: *true' src/content --include='*.md*' || true; } | while read -r f; do
  case "$(basename "$f")" in index.md|index.mdx) f=$(dirname "$f");; esac
  git reset -q -- "$f"
done

if git diff --cached --quiet; then echo "Nothing new to publish."; exit 0; fi
git diff --cached --stat
git commit -q -m "$msg"
git push -q origin main
echo "Pushed. The site updates in about a minute."
