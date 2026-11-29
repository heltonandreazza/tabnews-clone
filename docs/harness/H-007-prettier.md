# H-007: Format with Prettier, integrated with ESLint

- **Date:** 2026-11-29
- **Type:** Sensor
- **Applies when:** A JavaScript or TypeScript project has no formatter, or its ESLint
  config may conflict with a formatter.

**Problem.** The project had no formatter. Agents and people could format code in
different ways, and there was no command to check formatting.

**Change.** Added Prettier with its default options, `eslint-config-prettier` as the
Next.js ESLint guide shows, the scripts `format` and `format:check`, and an ignore file
for third-party and generated files. Formatted the whole repo once.

**Portable steps.**

1. Install Prettier at an exact version (`npm i -D --save-exact prettier`) and
   `eslint-config-prettier` (`npm i -D eslint-config-prettier`).
2. Add an empty `.prettierrc.json` (`{}`) so editors detect Prettier and use its
   defaults.
3. Add `.prettierignore` for files that tools write (lockfiles) and for vendored files
   that must stay byte-identical (for example skills pinned by content hash).
   Prettier also skips everything in `.gitignore`.
4. Add `eslint-config-prettier/flat` to the ESLint flat config, after the other configs.
5. Add the scripts `"format": "prettier --write ."` and
   `"format:check": "prettier --check ."`, and list them in the agent instruction file.
6. Before the first `format`, look for tool-managed blocks in Markdown files (BEGIN/END
   comments). Wrap each in `<!-- prettier-ignore-start -->` and
   `<!-- prettier-ignore-end -->`, outside the block, so the formatter does not change
   it.
7. Run `format`, review the diff, then run lint, the type check and the build.

**Verify.**

- `npm run format:check` prints "All matched files use Prettier code style!".
- `npx eslint .` still exits with code 0.
- Tool-managed blocks and vendored files are unchanged (`git diff` on them is empty).

**Sources.** "With Prettier" in
`node_modules/next/dist/docs/01-app/03-api-reference/05-config/03-eslint.md`
(Next.js 16.2.12). Ignore files and range ignores: https://prettier.io/docs/ignore.

**Project-specific details.** `prettier` 3.10.1 (exact) and `eslint-config-prettier`
^10.1.9. `.prettierignore` lists `.agents/`, the `.claude/skills/vercel-react-best-practices`
symlink, `package-lock.json` and `skills-lock.json`. The first format changed 8 files:
`.mcp.json`, `AGENTS.md`, `README.md`, three files in `docs/harness/`,
`src/app/page.tsx` and `src/app/confetti-burst.tsx`. Prettier first added a blank line
inside the `nextjs-agent-rules` block in `AGENTS.md`; step 6 came from that.
