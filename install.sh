#!/usr/bin/env bash
# Install the flow skills (and the vendored skills they read).
#
#   ./install.sh --project <repo-dir>   copy into <repo>/.agents/skills (every harness) and link
#                                       them from <repo>/.claude/skills (Claude Code)
#   ./install.sh --user                 link into ~/.agents/skills (OpenCode, Codex, Cursor, Gemini CLI)
#   ./install.sh --claude <config-dir>  link into a Claude Code profile, e.g. ~/.claude-personal
#   ./install.sh --dir <skills-dir>     link into any other skills folder
#   add --dry-run to any of them        show what would change, and any local edits that
#                                       an update would overwrite; change nothing
#   add --yes (project mode)            apply without asking when the update changes structure
#                                       (see skills/flow-setup/migrations.md) or overwrites your edits
#
# Links point at this repo, so a `git pull` here updates them. Run it again when a version adds a skill.
# Project mode uses copies so the project works on any machine and in CI; re-run it to update them.
# Link modes run no script on update, so they cannot show migration notes: flow-setup does it.
# Nothing is overwritten unless this script installed it.
set -euo pipefail

# Resolve symlinks, so this also works when npx runs it through a link.
script="${BASH_SOURCE[0]}"
while [[ -L "$script" ]]; do
  link_dir="$(cd "$(dirname "$script")" && pwd)"
  script="$(readlink "$script")"
  [[ "$script" == /* ]] || script="$link_dir/$script"
done
repo_dir="$(cd "$(dirname "$script")" && pwd)"
sources=("$repo_dir"/skills/* "$repo_dir"/vendor/mattpocock-skills/*/ "$repo_dir"/vendor/i-have-adhd/*/)

usage() {
  sed -n '2,14p' "$script" | sed 's/^# \{0,1\}//' >&2
  exit "${1:-1}"
}

dry_run=0
assume_yes=0

# Hash every file of an installed skill, except flow's own stamp files, one "hash  ./path" per line.
hash_tree() {
  local sum=(shasum -a 256)
  command -v shasum >/dev/null 2>&1 || sum=(sha256sum)
  (cd "$1" && find . -type f ! -name .flow-version ! -name .flow-manifest -print0 | LC_ALL=C sort -z | xargs -0 "${sum[@]}")
}

# Files changed, added or removed in an installed copy since flow installed it, one per line.
# Returns 2 when the copy has no manifest (installed before 0.13.0), so edits can't be told apart.
local_edits() {
  [[ -f "$1/.flow-manifest" ]] || return 2
  diff <(hash_tree "$1") "$1/.flow-manifest" | sed -n 's/^[<>] [0-9a-f]*  \.\///p' | LC_ALL=C sort -u
}

installed_version() {
  sed -n 's/^flow \([^,]*\),.*/\1/p' "$1/.flow-version" 2>/dev/null | head -n 1
}

flow_version() {
  local rev
  # Without a git checkout (npx), the version comes from package.json.
  if [[ ! -e "$repo_dir/.git" ]]; then
    rev="$(sed -n 's/^ *"version": *"\([^"]*\)".*/\1/p' "$repo_dir/package.json" 2>/dev/null | head -n 1)"
    echo "v${rev:-unknown}"
    return
  fi
  # A version tag when HEAD is on one (v0.1.0), the tag plus the distance from it
  # otherwise (v0.1.0-3-gb44f7bd), or the bare commit when there are no tags.
  rev="$(git -C "$repo_dir" describe --tags --always 2>/dev/null || echo "uncommitted")"
  if [[ -n "$(git -C "$repo_dir" status --porcelain 2>/dev/null)" ]]; then
    rev="$rev-dirty"
  fi
  echo "$rev"
}

# A sortable number from a version such as v0.18.0 or v0.18.0-3-gabc1234; nothing when it does not parse.
version_key() {
  local v="${1#v}"
  if [[ "$v" =~ ^([0-9]+)\.([0-9]+)\.([0-9]+) ]]; then
    echo $((10#${BASH_REMATCH[1]} * 1000000 + 10#${BASH_REMATCH[2]} * 1000 + 10#${BASH_REMATCH[3]}))
  fi
}

# Print the "## <version>" sections of migrations.md newer than $1 (a key, empty when the
# installed version is unknown) up to $2. With no installed version, only the newest one up to $2.
migration_notes() {
  local old_key="$1" new_key="$2" file="$repo_dir/skills/flow-setup/migrations.md"
  local line key printing=0 first=1
  [[ -f "$file" ]] || return 0
  while IFS= read -r line; do
    if [[ "$line" == "## "* ]]; then
      printing=0
      key="$(version_key "${line#\#\# }")"
      if [[ -n "$key" ]] && ((key <= new_key)); then
        if [[ -z "$old_key" ]]; then
          ((first)) && printing=1
          first=0
        elif ((key > old_key)); then
          printing=1
        fi
      fi
    fi
    ((printing)) && echo "$line"
  done <"$file"
  return 0
}

# Show what the update changes in the repo's structure and, unless it is a dry run, ask first.
confirm_migrations() {
  local agents_dir="$1" version="$2" target old old_key new_key notes
  target="$(sed -n 's/^ *"version": *"\([^"]*\)".*/\1/p' "$repo_dir/package.json" 2>/dev/null | head -n 1)"
  new_key="$(version_key "${target:-$version}")"
  # A first install has nothing to migrate.
  [[ -n "$new_key" && -f "$agents_dir/flow-work/.flow-version" ]] || return 0
  old="$(installed_version "$agents_dir/flow-work")"
  # The same build again, also one with no tag of its own yet.
  [[ "$old" != "$version" ]] || return 0
  old_key="$(version_key "$old")"
  notes="$(migration_notes "$old_key" "$new_key")"
  [[ -n "$notes" ]] || return 0

  echo "This update changes how flow works with your repo."
  [[ -n "$old_key" ]] || echo "The installed version is unknown, so this shows the newest change only."
  echo
  echo "$notes"
  echo
  ask_to_continue
}

# Every skill whose copy was edited in the project since it was installed; an update replaces it whole.
confirm_overwrites() {
  local agents_dir="$1" src name edits status found=""
  while read -r src; do
    name="$(basename "$src")"
    [[ -f "$agents_dir/$name/.flow-version" ]] || continue
    status=0
    edits="$(local_edits "$agents_dir/$name")" || status=$?
    ((status == 2)) && continue
    while IFS= read -r line; do
      [[ -n "$line" ]] && found+="  $name/$line"$'\n'
    done <<<"$edits"
  done < <(each_source)
  [[ -n "$found" ]] || return 0
  echo "You edited these files in the project's copies, and this update replaces them:"
  echo "$found"
  ask_to_continue
}

# Goes on in a dry run or with --yes; otherwise only when the user says so.
ask_to_continue() {
  local answer
  if ((dry_run || assume_yes)); then
    return 0
  fi
  if [[ ! -t 0 ]]; then
    echo "Nothing was changed: re-run with --yes to apply." >&2
    exit 1
  fi
  read -r -p "Continue? [y/N] " answer
  case "$answer" in
    y | Y | yes | YES) ;;
    *)
      echo "Nothing was changed."
      exit 1
      ;;
  esac
}

refuse_default_claude_profile() {
  if [[ "$1" == "$HOME/.claude" || "$1" == "$HOME/.claude/"* ]] && [[ "${FLOW_ALLOW_DEFAULT_PROFILE:-}" != "1" ]]; then
    echo "Refusing to install into the default Claude Code profile ($1)." >&2
    echo "Set FLOW_ALLOW_DEFAULT_PROFILE=1 if that is really what you want." >&2
    exit 1
  fi
}

each_source() {
  for src in "${sources[@]}"; do
    [[ -d "$src" ]] && echo "${src%/}"
  done
}

link_into() {
  local skills_dir="$1" src name dest
  ((dry_run)) || mkdir -p "$skills_dir"
  while read -r src; do
    name="$(basename "$src")"
    dest="$skills_dir/$name"
    if [[ -L "$dest" && "$(readlink "$dest")" == "$src" ]]; then
      echo "ok       $name"
    elif [[ -e "$dest" || -L "$dest" ]]; then
      echo "skipped  $name (already exists at $dest; remove it to link this repo's version)"
    elif ((dry_run)); then
      echo "would link  $name"
    else
      ln -s "$src" "$dest"
      echo "linked   $name"
    fi
  done < <(each_source)
  echo "Skills folder: $skills_dir"
  ((dry_run)) && echo "Dry run: nothing was changed. Run again without --dry-run to apply."
  return 0
}

install_project() {
  local project agents_dir claude_dir version stamp src name dest link
  local ignored=()
  project="$(cd "$1" && pwd)"
  refuse_default_claude_profile "$project"
  if [[ "$project" == "$HOME" ]]; then
    echo "Refusing to install into your home folder; pass a project folder." >&2
    exit 1
  fi
  if ! git -C "$project" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo "$project is not a git repository." >&2
    exit 1
  fi

  agents_dir="$project/.agents/skills"
  claude_dir="$project/.claude/skills"
  version="$(flow_version)"
  stamp="$(date +%Y-%m-%d)"

  confirm_migrations "$agents_dir" "$version"

  if ((dry_run)); then
    local old edits status
    while read -r src; do
      name="$(basename "$src")"
      dest="$agents_dir/$name"
      if [[ -e "$dest" && ! -f "$dest/.flow-version" ]]; then
        echo "would skip    $name (exists in .agents/skills and was not installed by flow)"
        continue
      elif [[ ! -e "$dest" ]]; then
        echo "would copy    $name (new)"
        continue
      fi
      old="$(installed_version "$dest")"
      status=0
      edits="$(local_edits "$dest")" || status=$?
      if [[ "$old" == "$version" && "$status" != 2 && -z "$edits" ]]; then
        echo "up to date    $name ($version)"
        continue
      fi
      echo "would update  $name (${old:-unknown} -> $version)"
      if ((status == 2)); then
        echo "              local edits: can't tell (installed before 0.13.0, with no manifest)"
      elif [[ -n "$edits" ]]; then
        echo "              local edits that would be lost:"
        while IFS= read -r line; do
          echo "                $line"
        done <<<"$edits"
      fi
    done < <(each_source)
    echo
    echo "Dry run: nothing was changed. Run again without --dry-run to apply."
    return 0
  fi

  confirm_overwrites "$agents_dir"

  mkdir -p "$agents_dir" "$claude_dir"

  while read -r src; do
    name="$(basename "$src")"

    # The copy, read by OpenCode, Codex, Cursor and Gemini CLI.
    dest="$agents_dir/$name"
    if [[ -e "$dest" && ! -f "$dest/.flow-version" ]]; then
      echo "skipped  $name (exists in .agents/skills and was not installed by flow)"
      continue
    fi
    local action="copied "
    [[ -e "$dest" ]] && action="updated"
    rm -rf "$dest"
    cp -R "$src" "$dest"
    printf 'flow %s, installed %s\nsource: flow/%s\n' "$version" "$stamp" "${src#"$repo_dir"/}" > "$dest/.flow-version"
    # What was installed, so a later --dry-run can show local edits.
    hash_tree "$dest" > "$dest/.flow-manifest" 2>/dev/null || rm -f "$dest/.flow-manifest"

    # A relative link for Claude Code, which only reads .claude/skills.
    link="$claude_dir/$name"
    if [[ -L "$link" && "$(readlink "$link")" == "../../.agents/skills/$name" ]]; then
      :
    elif [[ -d "$link" && ! -L "$link" && -f "$link/.flow-version" ]]; then
      rm -rf "$link"
      ln -s "../../.agents/skills/$name" "$link"
    elif [[ -e "$link" || -L "$link" ]]; then
      echo "         $name: .claude/skills/$name exists and was not installed by flow; Claude Code will use that one"
    else
      ln -s "../../.agents/skills/$name" "$link"
    fi
    echo "$action  $name"
    git -C "$project" check-ignore -q "$dest" && ignored+=("$name")
  done < <(each_source)

  if ((${#ignored[@]})); then
    echo
    echo "Warning: your .gitignore ignores these skills in .agents/skills, so they will not be committed: $(IFS=,; echo "${ignored[*]}")."
    echo "Add a line like '!.agents/skills/<name>/' for each one, or teammates will miss them."
  fi

  echo
  echo "Installed flow $version into $agents_dir (linked from $claude_dir)"
  echo "Next: open your agent in $project, run flow-setup, then commit .agents/skills, .claude/skills and docs/agents."
}

require_checkout() {
  if [[ ! -e "$repo_dir/.git" ]]; then
    echo "$1 links to this folder, which npx deletes. Clone the repo and run ./install.sh $1 from there." >&2
    exit 1
  fi
}

args=()
for arg in "$@"; do
  case "$arg" in
    --dry-run) dry_run=1 ;;
    --yes) assume_yes=1 ;;
    --project | --user | --claude | --dir) args+=("$arg") ;;
    -h | --help) usage 0 ;;
    -*)
      echo "Unknown option: $arg. Nothing was changed." >&2
      usage
      ;;
    *) args+=("$arg") ;;
  esac
done
set -- "${args[@]+"${args[@]}"}"

# One mode and its folder: anything else is a typo, and guessing would install in the wrong place.
expected=2
[[ "${1:-}" == --user ]] && expected=1
if (($# > expected)); then
  echo "Too many arguments: $*. Nothing was changed." >&2
  usage
fi

case "${1:-}" in
  --project)
    [[ -n "${2:-}" ]] || usage
    install_project "$2"
    ;;
  --user)
    require_checkout --user
    link_into "$HOME/.agents/skills"
    ;;
  --claude)
    require_checkout --claude
    [[ -n "${2:-}" ]] || usage
    [[ -d "$2" ]] || { echo "Claude Code config folder not found: $2" >&2; exit 1; }
    target="$(cd "$2" && pwd)"
    refuse_default_claude_profile "$target"
    link_into "$target/skills"
    ;;
  --dir)
    require_checkout --dir
    [[ -n "${2:-}" ]] || usage
    if ((dry_run)) && [[ ! -d "$2" ]]; then
      target="$2"
    else
      mkdir -p "$2"
      target="$(cd "$2" && pwd)"
    fi
    refuse_default_claude_profile "$target"
    link_into "$target"
    ;;
  *)
    usage
    ;;
esac
