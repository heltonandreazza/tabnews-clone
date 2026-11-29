# H-004: Install the React best practices skill with the `skills` CLI and a lockfile

- **Date:** 2026-11-29
- **Type:** Guide
- **Applies when:** The project uses React or Next.js: install this skill in every such
  project. The CLI and lockfile part also applies to any third-party agent skill that
  more than one agent tool should read at a pinned version.

**Problem.** Agents wrote React and Next.js code from general knowledge. They had no
shared, project-local guide for performance patterns (request waterfalls, bundle size,
server caching, re-renders). Skills copied by hand into one tool's folder reach only
that tool and have no record of their source or version.

**Change.** Installed Vercel's `vercel-react-best-practices` skill (70 rules in 8
categories, ranked by impact) with the `skills` CLI. The CLI puts one copy in
`.agents/skills/`, links it into each agent's skill folder, and records the source
commit and a content hash in `skills-lock.json`.

**Portable steps.**

1. Check the CLI package: `npm view skills repository.url maintainers`. Expect
   `vercel-labs/skills`.
2. List the skills in the source repo without installing:
   `npx skills@<version> add https://github.com/vercel-labs/agent-skills --list`.
3. Install at project level, not global, so the skill goes into git:
   `npx skills@<version> add https://github.com/vercel-labs/agent-skills --skill vercel-react-best-practices -y`.
4. Review every installed file before use; skills run with full agent permissions.
   Look for scripts (`find .agents -type f ! -name '*.md'`), outbound URLs, and
   instructions that ask for secrets or network calls.
5. Commit `.agents/skills/<name>/`, each agent's symlink (for example
   `.claude/skills/<name>`), and `skills-lock.json`.
6. To restore on another machine, run `npx skills experimental_install`. It reads
   `skills-lock.json`.
7. If the project has a harness change detector (H-003), make it watch `.agents/` and
   `skills-lock.json`.

**Verify.**

- `npx skills ls` lists the skill under "Project Skills" with each agent that uses it.
- The agent tool shows the skill in its skill list (in Claude Code, it appears in the
  available skills of a new session).
- `skills-lock.json` has the source repo, the commit and `computedHash`.

**Sources.** `npx skills add --help` and `npx skills ls` (skills 1.9.1); skill source
https://github.com/vercel-labs/agent-skills (`skills/react-best-practices/SKILL.md`).

**Project-specific details.** CLI `skills@1.9.1`. Skill `vercel-react-best-practices`
from `vercel-labs/agent-skills` at commit `5a37a6329fbad3666c3207392a6a7c0110e92efb`.
The CLI linked `.claude/skills/vercel-react-best-practices` to
`.agents/skills/vercel-react-best-practices`; `npx skills ls` shows it for Claude Code,
Codex and Cursor. Review on 2026-11-29: 75 files, all Markdown, no scripts, no
instructions that send data out. The CLI's scan showed Gen "Safe", Socket "0 alerts",
Snyk "Low Risk". `harness-check.sh` now also watches `.agents` and `skills-lock.json`.
