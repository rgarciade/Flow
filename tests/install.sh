#!/usr/bin/env bash
# install.sh on throwaway repos: what it installs, and that it never overwrites anything by surprise.
set -uo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
failures=0

check() {
  local name="$1"
  shift
  if "$@"; then echo "ok    $name"; else
    echo "FAIL  $name"
    failures=$((failures + 1))
  fi
}
fails() { ! "$@"; }
install() { "$root/install.sh" "$@" >"$work/output" 2>&1 </dev/null; }
said() { grep -q -- "$1" "$work/output"; }
new_repo() {
  repo="$work/$1"
  git init -q "$repo"
}

new_repo typo
check "a misspelled option stops" fails install --project "$repo" --dryrun
check "...and names it" said "Unknown option: --dryrun"
check "...and installs nothing" test ! -e "$repo/.agents"
check "a second folder stops" fails install --project "$repo" "$work"
check "no mode stops" fails install "$repo"
check "--help is not an error" install --help

new_repo project
check "a dry run works" install --project "$repo" --dry-run
check "...and changes nothing" test ! -e "$repo/.agents"
check "a first install works" install --project "$repo"
for skill in "$root"/skills/*/; do
  name="$(basename "$skill")"
  check "$name is copied" test -f "$repo/.agents/skills/$name/SKILL.md"
  check "$name is linked for Claude Code" test -f "$repo/.claude/skills/$name/SKILL.md"
done
check "a second install does not ask" install --project "$repo"

edited="$repo/.agents/skills/flow-work/SKILL.md"
echo "my own rule" >>"$edited"
check "an update over local edits stops" fails install --project "$repo"
check "...and names the file" said "flow-work/SKILL.md"
check "...and keeps the edit" grep -q "my own rule" "$edited"
check "--yes replaces it" install --project "$repo" --yes
check "...with flow's version" cmp -s "$edited" "$root/skills/flow-work/SKILL.md"

new_repo own-skill
mkdir -p "$repo/.agents/skills/flow-work"
echo mine >"$repo/.agents/skills/flow-work/SKILL.md"
check "a skill of the user with the same name is kept" install --project "$repo"
check "...untouched" grep -q mine "$repo/.agents/skills/flow-work/SKILL.md"

echo "$failures failed"
((failures == 0))
