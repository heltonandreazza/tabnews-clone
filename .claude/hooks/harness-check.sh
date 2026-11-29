#!/usr/bin/env bash
# Detects changes to the agent harness that may need an entry in
# docs/harness/. See .claude/skills/harness-log/SKILL.md.
#
# Modes:
#   (no args)        Stop hook. Reads hook JSON on stdin. Asks Claude to run the
#                    harness-log skill once per new set of harness changes.
#   --list           Print the base commit and the changed harness files.
#   --diff           Print the diff of the changed harness files since the base.
#   --mark-reviewed  Record the current harness changes as reviewed.
#
# Local state lives in .claude/harness-log.state (gitignored):
#   base=<commit>  changes are measured from this commit (plus the working tree)
#   seen=<hash>    fingerprint of the last change set the hook reported

set -u

root=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
cd "$root" || exit 0

state_file=".claude/harness-log.state"

# Files that steer or check agents. Keep in sync with "What counts as a harness
# change" in docs/harness/README.md.
pathspecs=(
  'AGENTS.md' 'CLAUDE.md' '.claude' '.mcp.json' '.agents' 'skills-lock.json'
  '.cursor' '.cursorrules' '.github' '.husky'
  'package.json'
  'eslint.config.*' '.eslintrc*' '.prettierrc*' 'prettier.config.*'
  'tsconfig*.json'
  'vitest.config.*' 'jest.config.*' 'playwright.config.*'
  ':(exclude).claude/harness-log.state'
  ':(exclude).claude/settings.local.json'
  ':(exclude)docs/harness'
)

read_state() { [ -f "$state_file" ] && sed -n "s/^$1=//p" "$state_file" | head -n 1; }

base=$(read_state base)
if [ -z "$base" ] || ! git cat-file -e "${base}^{commit}" 2>/dev/null; then
  base=$(git rev-parse --verify -q HEAD) || exit 0
fi
seen=$(read_state seen)

changed_files() {
  {
    git diff --name-only "$base" -- "${pathspecs[@]}"
    git ls-files --others --exclude-standard -- "${pathspecs[@]}"
  } | sort -u
}

# Path plus content hash of each changed file. Committing the files does not change
# it, so the hook does not report already-reviewed changes again after a commit.
fingerprint() {
  changed_files | while IFS= read -r f; do
    if [ -f "$f" ]; then
      printf '%s %s\n' "$f" "$(git hash-object -- "$f")"
    else
      printf '%s deleted\n' "$f"
    fi
  done | git hash-object --stdin
}

write_state() {
  mkdir -p "$(dirname "$state_file")"
  printf 'base=%s\nseen=%s\n' "$1" "$2" >"$state_file"
}

case "${1:-}" in
  --list)
    echo "base: $base"
    changed_files
    exit 0
    ;;
  --diff)
    git diff "$base" -- "${pathspecs[@]}"
    git ls-files --others --exclude-standard -- "${pathspecs[@]}" | while read -r f; do
      echo "=== untracked: $f"
      cat "$f"
    done
    exit 0
    ;;
  --mark-reviewed)
    head=$(git rev-parse HEAD)
    base="$head"
    write_state "$head" "$(fingerprint)"
    echo "Marked harness changes as reviewed (base=$head)."
    exit 0
    ;;
esac

# Stop hook mode.
input=$(cat)
if printf '%s' "$input" | grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

files=$(changed_files)
[ -z "$files" ] && exit 0

fp=$(fingerprint)
[ "$fp" = "$seen" ] && exit 0

# Report each change set only once, even if the user declines to log it.
write_state "$base" "$fp"

list=$(printf '%s' "$files" | paste -sd ',' - | sed 's/,/, /g')
reason="Harness files changed: ${list}. Run the harness-log skill to draft changelog entries and ask the user which ones to log. If none of these changes affect the harness, say so in one line."
reason=$(printf '%s' "$reason" | sed 's/\\/\\\\/g; s/"/\\"/g')
printf '{"decision":"block","reason":"%s"}\n' "$reason"
exit 0
