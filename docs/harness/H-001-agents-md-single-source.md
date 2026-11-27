# H-001: Make `AGENTS.md` the single source of agent instructions

- **Date:** 2026-11-27
- **Type:** Guide
- **Applies when:** The project has a `CLAUDE.md` (or other tool-specific instruction
  file) with project content, and more than one agent tool may work in the repo.

**Problem.** Project instructions lived in `CLAUDE.md`, but `AGENTS.md` is the only
file that all the main agent tools read:

- Claude Code reads `CLAUDE.md`. It reads `AGENTS.md` only when no `CLAUDE.md`
  exists, and its docs suggest an `@AGENTS.md` import in `CLAUDE.md`.
- Codex reads `AGENTS.md`. It reads `CLAUDE.md` only if you add that name to
  `project_doc_fallback_filenames`.
- Cursor reads `AGENTS.md` in the project root and subdirectories.
- GitHub Copilot reads `AGENTS.md` in its cloud agent, code review, CLI and VS Code
  Chat. VS Code Chat does not read `CLAUDE.md`.

So the content was not available to every agent. `CLAUDE.md` also started with
`@AGENTS.md`, so after a plain copy Claude would load each section twice.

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

   Claude Code's docs also allow a symlink (`ln -s AGENTS.md CLAUDE.md`), but the
   import works on every OS and leaves room for Claude-only lines.

5. Match the import to the real file name, with the same letter case. macOS ignores
   case in file names, but Linux and most CI runners do not.
6. Keep content in a tool-specific file only if it applies to that tool alone.

**Verify.**

- `CLAUDE.md` contains only `@AGENTS.md` (plus truly Claude-only content, if any).
- No section exists in both files.
- A new Claude Code session shows the `AGENTS.md` content in its loaded context.

**Sources.** Checked 2026-11-27.

- Claude Code: https://code.claude.com/docs/en/memory
- Codex: https://learn.chatgpt.com/docs/agent-configuration/agents-md (the old URL
  https://developers.openai.com/codex/guides/agents-md redirects here)
- Cursor: https://cursor.com/docs/rules
- GitHub Copilot: https://docs.github.com/en/copilot/reference/custom-instructions-support

**Project-specific details.** `AGENTS.md` starts with a Next.js managed block
(`<!-- BEGIN:nextjs-agent-rules -->` … `<!-- END:nextjs-agent-rules -->`) that tells
agents to read `node_modules/next/dist/docs/`. We kept it unchanged. A rule in
`CLAUDE.md` that repeated this block was not copied.
