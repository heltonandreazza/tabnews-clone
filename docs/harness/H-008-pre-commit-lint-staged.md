# H-008: Run ESLint and Prettier on staged files before each commit

- **Date:** 2026-11-29
- **Type:** Sensor
- **Applies when:** A JS/TS project has ESLint and Prettier (H-006, H-007) and uses git,
  but nothing stops unlinted or unformatted code from being committed.

**Problem.** Lint and format checks ran only when someone remembered to run them. Agents
and people could commit code with lint errors or wrong formatting.

**Change.** Added a Husky `pre-commit` hook that runs lint-staged. lint-staged runs
`eslint --fix` and `prettier --write` on staged code files and
`prettier --write --ignore-unknown` on all other staged files. It adds the fixes to the
commit and blocks the commit when an error is left. Added a rule to `AGENTS.md`: do not
skip the hook.

**Portable steps.**

1. Read the docs for the versions you install: Husky `docs/get-started.md` and the
   lint-staged `README.md`, at the matching release tags on GitHub.
2. `npm install --save-dev husky lint-staged`, then `npx husky init`. This creates
   `.husky/pre-commit` and adds `"prepare": "husky"`, so `npm install` turns on the hooks
   for everyone.
3. Set `.husky/pre-commit` to `npx lint-staged`.
4. Add the config to `package.json` under `"lint-staged"`. Use the README's negation
   pattern so that ESLint and Prettier never edit the same file at the same time:
   `"*.{js,jsx,mjs,cjs,ts,tsx}": ["eslint --fix --max-warnings=0 --no-warn-ignored", "prettier --write"]`
   and `"!(*.js|*.jsx|*.mjs|*.cjs|*.ts|*.tsx)": "prettier --write --ignore-unknown"`.
   With ESLint flat config, `--no-warn-ignored` hides warnings for ignored files.
5. On Next.js 16+, call ESLint directly. The README's "Integrate with Next.js" example
   uses `next lint`, which Next.js 16 removed.
6. Add a rule to the agent instruction file: fix the cause when the hook fails; do not
   use `--no-verify` or `HUSKY=0`.
7. Test in a temporary clone: commit the setup, run `npm install`, then try passing and
   failing commits (see "Verify").

**Verify.** In a fresh clone after `npm install`, `git config core.hooksPath` is
`.husky/_`, and:

- A clean file commits unchanged.
- A badly formatted file commits in the fixed form.
- An auto-fixable lint problem (for example `prefer-const`) commits in the fixed form.
- A lint error, a lint warning, or a file Prettier cannot parse blocks the commit
  (exit code 1), and the file stays as it was.

**Sources.** https://github.com/typicode/husky/blob/v9.1.7/docs/get-started.md and
https://github.com/lint-staged/lint-staged/blob/v17.6.3/README.md ("Installation and
setup", "Task concurrency", "Examples", "ESLint >= 8.51.0 && Flat ESLint config").

**Project-specific details.** `husky` ^9.1.7, `lint-staged` ^17.6.3 (needs Node.js
22.22.1 or later). Test results on 2026-11-29, 7 cases: clean TS file committed
unchanged; badly formatted TS file committed formatted; broken JSON blocked by Prettier
(`SyntaxError`); `let` changed to `const` by `eslint --fix`; `any` blocked by
`@typescript-eslint/no-explicit-any`; an unused variable blocked by
`@typescript-eslint/no-unused-vars` (a warning, blocked by `--max-warnings=0`, while
`npm run lint` lets warnings pass); Markdown committed formatted.
