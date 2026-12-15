#!/usr/bin/env bash
# Publishes finished posts: runs every check, leaves drafts out, commits and pushes.
# GitHub then rebuilds the site. Usage: ./publish.sh [--dry-run] "Add the Pi-hole post"
# --dry-run runs all the checks and shows what would be committed, without committing or pushing.
set -euo pipefail
cd "$(dirname "$0")"

dry_run=false
msg="Update the blog"
for arg in "$@"; do
  case "$arg" in
    --dry-run) dry_run=true ;;
    -*) echo "Unknown option: $arg" >&2; exit 1 ;;
    *) msg=$arg ;;
  esac
done

# This can run from a shell that never loaded nvm: load it only if node is missing.
if ! command -v node >/dev/null 2>&1; then
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  set +eu # nvm.sh does not survive strict mode
  [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
  set -eu
fi

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

stop() {
  echo >&2
  echo "Publish stopped: $1 Nothing was committed or pushed." >&2
  exit 1
}

# A real publish pushes main, so it has to run there
if ! $dry_run && [ "$(git symbolic-ref --short -q HEAD)" != main ]; then
  stop "publishing only works from the main branch (--dry-run works from any branch)."
fi

# Finished posts must not have leftover notes
left=$(grep -rlE '\[OWNER|TODO' src/content --include='*.md*' | xargs -r grep -LE '^draft: *true' || true)
if [ -n "$left" ]; then stop $'leftover [OWNER or TODO notes in:\n'"$left"$'\n'; fi

# Finished posts with no cover get one made from their title, before the checks look at it
npm run --silent cover -- --missing || stop "a cover could not be made (see above)."

# Every finished post needs a passing critique of its current content. Said early, before the slow checks.
node scripts/vetting.mjs || stop "a post is not vetted (see above)."

# Every check: design rules, build, tests, built pages, Impeccable, browser
if ! npm run verify 2>&1 | tee "$tmp/verify.log"; then
  # npm prints "> name@version script" before each step, so the last one is the step that failed
  failed=$(awk '/^> [^ ]+@[^ ]+ / { step = $3 } END { print step }' "$tmp/verify.log")
  stop "the '${failed:-verify}' check failed (see above)."
fi

# Stages everything except drafts
stage() {
  git add -A
  # Drafts stay on this PC: unstage each draft, with its whole folder if it is a page bundle
  { grep -rlE '^draft: *true' src/content --include='*.md*' || true; } | while read -r f; do
    case "$(basename "$f")" in index.md|index.mdx) f=$(dirname "$f");; esac
    git reset -q -- "$f"
    # Its critique record stays here too
    id=${f#src/content/blog/}
    id=${id%.md*}
    git reset -q -- "vetting/$id.md"
  done
}

# Work out what would be committed on a copy of the index, so nothing is staged until it all passes
cp -p "$(git rev-parse --git-path index)" "$tmp/index"
(export GIT_INDEX_FILE="$tmp/index"
  stage
  git -c core.quotepath=off diff --cached --name-only --diff-filter=ACMR >"$tmp/changed"
  git diff --cached --stat >"$tmp/stat")

if [ ! -s "$tmp/stat" ]; then echo "Nothing new to publish."; exit 0; fi

# Impeccable again, on the posts being published and the changed UI files.
# Files are named one by one because a folder scan skips .md and .mdx.
ui='\.(astro|css|vue|svelte|html|js|jsx|mjs|ts|tsx)$'
mapfile -t files < <(
  {
    { grep -E '^src/content/blog/' "$tmp/changed" || true; } | cut -d/ -f1-5 | sort -u |
      while read -r post; do find "$post" -type f | { grep -E "\.mdx?$|$ui" || true; }; done
    grep -E "^(src|public)/.*$ui" "$tmp/changed" || true
  } | sort -u
)
if [ ${#files[@]} -gt 0 ]; then
  echo
  echo "Impeccable on ${#files[@]} file(s) being published:"
  printf '  %s\n' "${files[@]}"
  npx --no-install impeccable detect --no-advisory "${files[@]}" ||
    stop "the Impeccable check on the files being published failed (see above)."
fi

if $dry_run; then
  echo
  echo "Dry run: all checks passed. This would be committed as \"$msg\" and pushed to main:"
  cat "$tmp/stat"
  exit 0
fi

stage
git diff --cached --stat
git commit -q -m "$msg"
git push -q origin main
echo "Pushed. The site updates in about a minute."
