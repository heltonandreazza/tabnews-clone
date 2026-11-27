---
name: harness-log
description: Review recent changes to the agent harness (AGENTS.md, CLAUDE.md, .claude/ hooks, skills and settings, CI workflows, lint/type/test configs, package.json scripts), draft entries for the harness changelog in docs/harness/, and ask the user which ones to log. Use when the harness-check Stop hook asks for it, when the user types /harness-log, or after you change how agents are guided or checked in this project.
argument-hint: "[git range, e.g. HEAD~5..HEAD]"
---

# harness-log

Keep the harness changelog in `docs/harness/` complete. Detection is automatic;
writing to the changelog needs the user's confirmation.

## 1. Collect the changes

- No argument: run `.claude/hooks/harness-check.sh --list` for the changed files, then
  `.claude/hooks/harness-check.sh --diff` for the diff. Changes are measured from the
  last reviewed commit and include uncommitted and untracked files.
- With a git range in `$ARGUMENTS`: use `git log --stat $ARGUMENTS` and
  `git diff $ARGUMENTS` instead. Use this to catch changes made outside Claude Code
  (by the user or by other agents).

## 2. Decide what is a harness change

Read `docs/harness/README.md` first: "What counts as a harness change", the
"Index" and "Candidate changes". Open an entry file only when you need its details,
for example to check whether a change is already covered.

For each changed file, decide:

- **Harness change:** it changes how agents are guided (instructions, skills, rules),
  checked (lint, type check, tests, hooks, CI) or allowed to act (settings, MCP).
- **Not a harness change:** feature code, dependency bumps, formatting, typo fixes in
  instruction files, or a `package.json` change that does not touch scripts used as
  checks.
- **Already logged:** an existing entry covers it. If the change fixes or extends
  that entry, draft an update to its file instead of a new entry.

Group related files into one entry. One entry is one idea that another project could
apply on its own.

If nothing qualifies, tell the user in one line, run
`.claude/hooks/harness-check.sh --mark-reviewed`, and stop.

## 3. Draft entries

- Use the "Entry template" in `docs/harness/README.md`. Fill every field.
- Use the next free `H-NNN` ID from the index, and a short slug for the file name.
- Keep "Portable steps" free of this project's names and values. Put those in
  "Project-specific details".
- Write "Applies when" so that an agent in another project can decide apply / adapt /
  skip from it.
- If the change teaches a new decision rule, draft a line for "Principles" with the
  entry ID.
- If the change completes an item in "Candidate changes", plan to remove that item.

## 4. Ask the user

Show each draft in full in chat. Then use AskUserQuestion with `multiSelect: true`:
one option per draft, labeled `H-NNN: <title>`, with a one-line description. Up to 4
options per question; use more questions for more drafts. The user can pick "Other" to
ask for edits: apply the edits and ask again.

Do not write to the changelog before the user answers.

## 5. Write and close

1. Follow "Adding an entry" in `docs/harness/README.md`: create
   `docs/harness/H-NNN-<slug>.md`, add the index row, add approved principles, and
   remove completed candidates. For an approved update, edit the existing entry file
   and its index row.
2. Run `.claude/hooks/harness-check.sh --mark-reviewed`, also when the user rejected
   every draft, so the hook does not report the same changes again.
3. Report in one or two lines: which entries were logged and which were skipped.
