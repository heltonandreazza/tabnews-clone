# H-001: Make `AGENTS.md` the single source of agent instructions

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
