# H-006: Follow the Next.js ESLint guide, with a `lint:fix` script

- **Date:** 2026-11-29
- **Type:** Sensor
- **Applies when:** A Next.js 16+ project lints with ESLint (flat config), or still uses
  the removed `next lint`.

**Problem.** The scaffold had ESLint, but no script for automatic fixes, and agents had
no documented command for it.

**Change.** Checked the setup against the official guide and added
`"lint:fix": "eslint --fix"`. Listed it in `AGENTS.md`.

**Portable steps.**

1. Read the guide that ships with the installed version:
   `node_modules/next/dist/docs/01-app/03-api-reference/05-config/03-eslint.md`.
2. Install `eslint` and `eslint-config-next` as dev dependencies, with
   `eslint-config-next` at the same version as `next`.
3. Use `eslint.config.mjs` with `eslint-config-next/core-web-vitals`, plus
   `eslint-config-next/typescript` for TypeScript, and the default `globalIgnores`
   (`.next/**`, `out/**`, `build/**`, `next-env.d.ts`).
4. Add the scripts `"lint": "eslint"` and `"lint:fix": "eslint --fix"`. Do not use
   `next lint`, which Next.js 16 removed, and remove any `eslint` option from
   `next.config`.
5. List both commands in the agent instruction file.

**Verify.**

- `npm run lint` exits with code 0, or lists findings.
- `npx eslint --print-config <file>` shows `@next/next/*` rules.

**Sources.** `03-eslint.md` and `01-installation.md` ("Set up linting") in
`node_modules/next/dist/docs/` (Next.js 16.2.12).

**Project-specific details.** ESLint 9.39.5 and `eslint-config-next` 16.2.12 were already
installed by `create-next-app`, with the guide's TypeScript config. The first run found
0 problems. On `src/app/page.tsx` the config applies 112 rules: 21 `@next/next`,
16 `react-hooks` and 20 `@typescript-eslint`.
