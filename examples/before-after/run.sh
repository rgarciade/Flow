#!/usr/bin/env bash
# Rebuilds output/ : turns each example into a throwaway repo (before = main, after = a branch)
# and runs flow-before-after on it. Needs Node 20 or later; screenshots need Playwright, which is
# taken from NODE_PATH when it is there, or installed in the throwaway repo.
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
script="$here/../../skills/flow-before-after/scripts/before-after.mjs"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

commit() {
  git add -A
  git -c user.name=example -c user.email=example@example.com commit -qm "$1"
}

for example in web api; do
  repo="$work/$example"
  cp -R "$here/$example/project" "$repo"
  cp "$here/$example/before/"* "$repo/"
  cd "$repo"
  git init -q -b main
  echo node_modules > .gitignore
  commit before
  git switch -qc change
  cp "$here/$example/after/"* "$repo/"
  commit after
  if [[ "$example" == web ]] && ! node -e "require('playwright')" 2>/dev/null; then
    npm install --no-save --silent playwright
    npx playwright install chromium
  fi
  node "$script" --base main --cases "$here/$example/cases.mjs" --out "$here/output/$example"
done
