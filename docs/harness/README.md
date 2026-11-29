# Harness changelog

This folder records each change we make to the **agent harness** of this project. Each
change has its own file: what we changed, why we changed it, and how to apply the same
change to another project.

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
do not need an entry. A fix to an existing harness change updates that change's file;
it does not get a new entry.

## How to use this folder in another project

If you are an agent and the user asked you to apply this harness to another project:

1. Read this file: the **Principles** and the **Index**.
2. Inspect the target project before you plan. Check which agent instruction files
   exist, the stack, the package manager, the scripts, the tests, and the CI.
3. For each row in the index, decide one of: **apply**, **adapt**, **skip** or
   **already done**, from its "Applies when" column. Open the entry file for every row
   you apply or adapt, and for any row you cannot decide from the index alone.
4. Use only the "Portable steps" of an entry. Do not copy the "Project-specific
   details": they describe this project, not the target.
5. Write a plan with one item per entry: decision, reason, concrete steps for the
   target project, and how to verify each step.
6. Show the plan to the user and wait for approval before you change files.
7. Apply H-003 (or its equivalent) so the target project keeps its own harness
   changelog.

Prompt the user can paste into the other project:

```text
Read <path-to>/tabnews-clone/docs/harness/README.md and follow "How to use this
folder in another project". Inspect this project, then write a plan to apply each
harness change that fits here (apply / adapt / skip / already done, with reasons and
verification steps). Do not change files until I approve the plan.
```

## Principles

Decision rules learned from the changes. Use them for new harness work too.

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
  BEGIN/END comments) as they are, and add your content outside them. Protect them
  from formatters with ignore markers outside the block. (H-001, H-007)
- **Review third-party skills before use, and pin them.** Read every file of an
  installed skill, and keep a lockfile with the source commit. (H-004)
- **Prefer official tools to custom scripts.** For measurement and checks, use a
  standard, pinned tool that the project declares. Write custom tooling only after the
  user agrees. (H-005)

## Index

One row per change, oldest first. IDs never change.

| ID                                                | Change                                                                      | Type            | Applies when                                                                                                       |
| ------------------------------------------------- | --------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------ |
| [H-001](H-001-agents-md-single-source.md)         | Make `AGENTS.md` the single source of agent instructions                    | Guide           | `CLAUDE.md` or another tool-specific file holds project content, and more than one agent tool may work in the repo |
| [H-002](H-002-remove-short-lived-content.md)      | Remove short-lived and narrow content from `AGENTS.md`                      | Guide           | An agent instruction file has project status, history, exact versions, placeholders or task-specific trivia        |
| [H-003](H-003-changelog-with-detection.md)        | Add a harness changelog with automatic detection                            | Guide + Sensor  | Always; the hook part needs Claude Code                                                                            |
| [H-004](H-004-react-best-practices-skill.md)      | Install the React best practices skill with the `skills` CLI and a lockfile | Guide           | Always for React or Next.js projects; the CLI part for any third-party skill                                       |
| [H-005](H-005-chrome-devtools-mcp-performance.md) | Measure performance with the Chrome DevTools MCP server                     | Runtime + Guide | Web apps where agents measure or compare page performance                                                          |
| [H-006](H-006-nextjs-eslint-guide.md)             | Follow the Next.js ESLint guide, with a `lint:fix` script                   | Sensor          | Next.js 16+ projects that lint with ESLint, or still use `next lint`                                               |
| [H-007](H-007-prettier.md)                        | Format with Prettier, integrated with ESLint                                | Sensor          | JS/TS projects without a formatter, or with ESLint rules that may conflict with one                                |
| [H-008](H-008-pre-commit-lint-staged.md)          | Run ESLint and Prettier on staged files before each commit                  | Sensor          | JS/TS projects with ESLint and Prettier where nothing blocks unchecked commits                                     |

## Candidate changes (not applied)

Ideas for this project that are not done yet. Remove an item when it becomes an entry.

- **Type check script:** add `"typecheck": "tsc --noEmit"` to `package.json`.
- **Test runner:** add a test runner and a first test, plus a `test` script.
- **Check hook:** add an agent hook that runs lint and the type check after each edit,
  so the agent gets feedback without being asked.
- **CI gate:** run lint, type check and tests on each pull request.
- **Commands in `AGENTS.md`:** list the new scripts when they exist.

## Adding an entry

1. Create `docs/harness/H-NNN-<short-slug>.md` with the next free ID and the template
   below.
2. Add a row to the **Index**. Keep "Applies when" short enough to decide from the
   index alone.
3. Add any new decision rule to **Principles** with the entry ID.
4. Remove the item from **Candidate changes** if the entry completes it.

## Entry template

```markdown
# H-NNN: <short imperative title>

- **Date:** YYYY-MM-DD
- **Type:** Guide | Sensor | Runtime
- **Applies when:** <conditions in a target project that make this change useful>

**Problem.** <what was wrong or missing, and its effect on agents>

**Change.** <what we did, in one or two sentences>

**Portable steps.**

1. <step that works in any project>

**Verify.**

- <check that proves the change works>

**Sources.** <docs or references for facts the steps rely on; omit if none>

**Project-specific details.** <file names, values and choices that only apply here>
```
