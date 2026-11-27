<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# tabnews-clone

## Goal

A clone of TabNews (tabnews.com.br), a Brazilian developer community where users publish
posts, comment, and earn TabCoins.

## Stack

Exact versions live in `package.json`.

- Next.js 16 with the App Router (`src/app/`)
- React 19
- TypeScript 5 (strict). Path alias `@/*` maps to `./src/*`.
- Tailwind CSS 4 through `@tailwindcss/postcss`. Theme tokens live in `src/app/globals.css`.
- ESLint 9 with `eslint-config-next`

## Commands

- `npm run dev` — start the dev server
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — run ESLint

## Rules

- `next.config.ts` pins `turbopack.root` to this folder. Keep it: without it, Turbopack
  picks a parent folder when another `package-lock.json` exists higher up.
- When you change the harness (agent instruction files, hooks, checks, CI gates,
  agent settings), add an entry to `docs/harness-changelog.md`. Use its template. In
  Claude Code, the `harness-log` skill drafts the entries; a Stop hook reminds you.
