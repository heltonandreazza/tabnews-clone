# H-002: Remove short-lived and narrow content from `AGENTS.md`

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
