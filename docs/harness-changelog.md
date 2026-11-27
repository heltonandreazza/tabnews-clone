# Harness changelog

This file records each change we make to the **agent harness** of this project. It
records what we changed, why we changed it, and how to apply the same change to
another project.

It has two purposes:

1. History: a full record of the harness of this project.
2. Reuse: a reference that an agent in another project can read to plan the same
   improvements there.

## What counts as a harness change

The harness is everything around the coding agent that steers its work or checks it.

- **Guides** (before the agent acts): agent instruction files (`AGENTS.md`,
  `CLAUDE.md`, Cursor or Copilot rules), specs, skills, slash commands.
- **Sensors** (after the agent acts): type checks, linters, tests, hooks that run
  checks, CI gates, review steps.
- **Runtime settings**: permissions, allowed tools, MCP servers, agent settings files.

Feature code is not a harness change. Edits that only fix a typo in an instruction file
do not need an entry.

## How to use this file in another project

If you are an agent and the user asked you to apply this harness to another project:

1. Read the **Principles** section, then every entry in **Changes**, oldest first.
2. Inspect the target project before you plan. Check which agent instruction files
   exist, the stack, the package manager, the scripts, the tests, and the CI.
3. For each entry, decide one of: **apply**, **adapt**, **skip** or **already done**.
   Give the reason. Use the entry's "Applies when" field to decide.
4. Use only the "Portable steps" of an entry. Do not copy the "Project-specific
   details": they describe this project, not the target.
5. Write a plan with one item per entry: decision, reason, concrete steps for the
   target project, and how to verify each step.
6. Show the plan to the user and wait for approval before you change files.
7. After you apply changes, start a harness changelog in the target project with the
   template below, so that project keeps its own history. Add this rule to the target
   project's `AGENTS.md`:

   ```markdown
   - When you change the harness (agent instruction files, hooks, checks, CI gates,
     agent settings), add an entry to `docs/harness-changelog.md`. Use its template.
   ```

Prompt the user can paste into the other project:

```text
Read <path-to>/tabnews-clone/docs/harness-changelog.md. Inspect this project, then
write a plan to apply each harness change that fits here (apply / adapt / skip /
already done, with reasons and verification steps). Do not change files until I
approve the plan.
```

## Principles

Decision rules learned from the changes below. Use them for new harness work too.

- **One source of truth for agent instructions.** Put shared instructions in
  `AGENTS.md`. Tool-specific files only import or point to it. (H-001)
- **Every line must be true in every session.** Remove facts that change with normal
  work: current state, commit history, placeholder content, "not built yet" lists.
  (H-002)
- **Every line must help every agent.** Remove narrow details that only matter for one
  kind of task and that the code already shows. (H-002)
- **Prefer pointers to copies.** Say where a fact lives (for example, "exact versions
  live in `package.json`") instead of copying a value that will drift. (H-002)
- **Keep the "why" of non-obvious settings.** A setting that looks removable but is
  not (for example, `turbopack.root`) needs one line that says why it exists. (H-002)
- **Verify before you prune.** Check each claim in an instruction file against the
  code. Fix wrong facts first, then remove what does not belong. (H-002)
- **Do not edit tool-managed blocks.** Keep blocks that a tool generates (marked by
  BEGIN/END comments) as they are, and add your content outside them. (H-001)

## Changes

Newest entries go at the bottom. IDs never change.

### H-001: Make `AGENTS.md` the single source of agent instructions

- **Date:** 2026-11-27
- **Type:** Guide
- **Applies when:** The project has a `CLAUDE.md` (or other tool-specific instruction
  file) with project content, and more than one agent tool may work in the repo.

**Problem.** Project instructions lived in `CLAUDE.md`. Claude Code reads `CLAUDE.md`,
but other agents (Codex, Cursor, Copilot and others) read `AGENTS.md`. The content was
not available to every agent. `CLAUDE.md` also started with `@AGENTS.md`, so after a
plain copy Claude would load each section twice.

**Change.** Moved all project content from `CLAUDE.md` into `AGENTS.md`. Reduced
`CLAUDE.md` to one import line.

**Portable steps.**

1. Read every agent instruction file in the repo (`CLAUDE.md`, `AGENTS.md`,
   `.cursor/rules/`, `.github/copilot-instructions.md` and others).
2. Move the content that is not tool-specific into `AGENTS.md`. Remove duplicates.
3. If `AGENTS.md` has a tool-managed block (BEGIN/END comments), keep it unchanged and
   add the new content after it.
4. Replace the content of `CLAUDE.md` with this single line:

   ```markdown
   @AGENTS.md
   ```

5. Match the import to the real file name, with the same letter case. macOS ignores
   case in file names, but Linux and most CI runners do not.
6. Keep content in a tool-specific file only if it applies to that tool alone.

**Verify.**

- `CLAUDE.md` contains only `@AGENTS.md` (plus truly Claude-only content, if any).
- No section exists in both files.
- A new Claude Code session shows the `AGENTS.md` content in its loaded context.

**Project-specific details.** `AGENTS.md` starts with a Next.js managed block
(`<!-- BEGIN:nextjs-agent-rules -->` … `<!-- END:nextjs-agent-rules -->`) that tells
agents to read `node_modules/next/dist/docs/`. We kept it unchanged. A rule in
`CLAUDE.md` that repeated this block was not copied.

### H-002: Remove short-lived and narrow content from `AGENTS.md`

- **Date:** 2026-11-27
- **Type:** Guide
- **Applies when:** An agent instruction file has project status, history, exact
  versions, placeholder details or task-specific trivia.

**Problem.** `AGENTS.md` had content that would soon be wrong (current state, commit
list, exact versions, a scope assumption) and details too narrow to help every agent
(font setup, Tailwind import syntax, a list of docs folders). Wrong or irrelevant
instructions waste context and can mislead agents.

**Change.** Two passes.

1. Review: checked every claim against the code (`package.json`, `next.config.ts`,
   `tsconfig.json`, `src/app/layout.tsx`, `src/app/globals.css`, the docs folder,
   `git log`). All claims were correct. Removed the commit list and changed exact
   versions to major versions with a pointer to `package.json`.
2. Prune: removed everything that is not true in every session or not useful to every
   agent.

**Portable steps.**

1. Check each claim in `AGENTS.md` against the code. Fix wrong facts.
2. For each line, ask:
   - Is it still true after the next normal feature or commit? If not, remove it.
   - Does it help most agents in most sessions? If not, remove it.
   - Can an agent find it fast in the code? If yes, remove it, unless it prevents a
     likely mistake.
   - Is it a value that drifts (version, count, list of files)? Replace it with a
     pointer to where the value lives.
3. Keep: a one-sentence goal, the stack at major-version level, commands, and rules
   that prevent mistakes (with their reason).
4. Move project status, roadmap and open questions to other docs (for example a
   README, a spec or the issue tracker), not to agent instructions.

**Verify.**

- Every line in `AGENTS.md` passes the questions in step 2.
- No line mentions current progress, recent commits or "not built yet".

**Project-specific details.** Removed: "Current state" section (scaffold, "Helton"
placeholder text, no database/API/auth/tests), the scope assumption under "Goal", the
fonts line, the Tailwind `@import`/`@theme inline` detail, and the list of Next.js docs
folders. Kept: the Next.js managed block, Goal, Stack (major versions plus
"Exact versions live in `package.json`"), Commands, and the `turbopack.root` rule.

Resulting structure of `AGENTS.md`:

```markdown
<tool-managed block, unchanged>

# <project name>

## Goal
<one sentence>

## Stack
Exact versions live in `package.json`.
- <framework + major version>
- ...

## Commands
- `<command>` — <what it does>

## Rules
- <rule that prevents a likely mistake>. <why>
```

### H-003: Add a harness changelog with automatic detection

- **Date:** 2026-11-27
- **Type:** Guide + Sensor
- **Applies when:** Always. Any project where you improve the harness and may want to
  reuse the work. The hook part needs Claude Code; other agents rely on the
  `AGENTS.md` rule.

**Problem.** Harness improvements were only in chat history and diffs. There was no
record of why each change was made, no way to reuse the work in another project, and
nothing to make sure new harness changes get recorded.

**Change.** Created `docs/harness-changelog.md` (principles, entries, reuse
instructions, entry template). Added an `AGENTS.md` rule to log every harness change.
Added a Stop hook that detects unlogged harness changes and a `harness-log` skill that
drafts entries and asks the user which to log. Detection is automatic; writing needs
the user's confirmation.

**Portable steps.**

1. Create `docs/harness-changelog.md`. Copy the sections "What counts as a harness
   change", "How to use this file in another project", "Principles" (only the ones
   that apply) and "Entry template". Add one entry for each harness change already
   made.
2. Add this rule to the "Rules" section of `AGENTS.md`:

   ```markdown
   - When you change the harness (agent instruction files, hooks, checks, CI gates,
     agent settings), add an entry to `docs/harness-changelog.md`. Use its template.
   ```

3. Copy `.claude/hooks/harness-check.sh`. Adjust its `pathspecs` list to the target
   project's harness files (instruction files, agent settings, CI, lint/type/test
   configs). Make it executable.
4. Register it as a Stop hook in `.claude/settings.json`:

   ```json
   {"hooks":{"Stop":[{"hooks":[{"type":"command",
     "command":"\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/harness-check.sh"}]}]}}
   ```

5. Add `.claude/harness-log.state` to `.gitignore`.
6. Copy `.claude/skills/harness-log/SKILL.md`.

**How it works.** The hook compares the harness files with the last reviewed commit,
including uncommitted and untracked files. If they changed and the change set is new,
it blocks the stop once and asks Claude to run the skill. It reports each change set
only once, and it skips when `stop_hook_active` is true, so it cannot loop. The skill
classifies the changes, drafts entries, asks the user with a multi-select question,
writes only the approved entries, then runs `harness-check.sh --mark-reviewed`. Run
`/harness-log <git range>` to catch changes made outside Claude Code.

**Verify.**

- `echo '{}' | .claude/hooks/harness-check.sh` prints a `{"decision":"block",...}`
  JSON line when harness files changed, and prints nothing on a second run.
- After `--mark-reviewed`, the hook prints nothing until a harness file changes again.
- At the end of a Claude Code session that edits a harness file, Claude runs the skill
  and asks which entries to log.

**Sources.** Stop hook input, `decision: "block"` output and `$CLAUDE_PROJECT_DIR`:
https://code.claude.com/docs/en/hooks. Skill location, frontmatter and `$ARGUMENTS`:
https://code.claude.com/docs/en/skills.

**Project-specific details.** The `pathspecs` list covers `AGENTS.md`, `CLAUDE.md`,
`.claude/`, `.mcp.json`, `.cursor/`, `.github/`, `.husky/`, `package.json`, ESLint,
Prettier, `tsconfig*.json`, and Vitest/Jest/Playwright configs. It excludes the
changelog, the state file and `.claude/settings.local.json`.

## Candidate changes (not applied)

Ideas for this project that are not done yet. Move an item to **Changes** when you
apply it.

- **Type check script:** add `"typecheck": "tsc --noEmit"` to `package.json`.
- **Test runner:** add a test runner and a first test, plus a `test` script.
- **Check hook:** add an agent hook that runs lint and the type check after each edit,
  so the agent gets feedback without being asked.
- **CI gate:** run lint, type check and tests on each pull request.
- **Commands in `AGENTS.md`:** list the new scripts when they exist.

## Entry template

```markdown
### H-NNN: <short imperative title>

- **Date:** YYYY-MM-DD
- **Type:** Guide | Sensor | Runtime
- **Applies when:** <conditions in a target project that make this change useful>

**Problem.** <what was wrong or missing, and its effect on agents>

**Change.** <what we did, in one or two sentences>

**Portable steps.**

1. <step that works in any project>

**Verify.**

- <check that proves the change works>

**Project-specific details.** <file names, values and choices that only apply here>
```
