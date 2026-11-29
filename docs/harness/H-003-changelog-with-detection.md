# H-003: Add a harness changelog with automatic detection

- **Date:** 2026-11-27
- **Type:** Guide + Sensor
- **Applies when:** Always. Any project where you improve the harness and may want to
  reuse the work. The hook part needs Claude Code; other agents rely on the
  `AGENTS.md` rule.

**Problem.** Harness improvements were only in chat history and diffs. There was no
record of why each change was made, no way to reuse the work in another project, and
nothing to make sure new harness changes get recorded.

**Change.** Created `docs/harness/`: a `README.md` (principles, index, reuse
instructions, entry template) and one file per harness change. Added an `AGENTS.md`
rule to log every harness change. Added a Stop hook that detects unlogged harness
changes and a `harness-log` skill that drafts entries and asks the user which to log.
Detection is automatic; writing needs the user's confirmation.

One file per change, not one big file: readers (the skill, or an agent in another
project) read the small README and index, then open only the entries they need. One
file per change, not one per commit: a commit can hold zero or several harness ideas,
and git already records commits.

**Portable steps.**

1. Create `docs/harness/README.md`. Copy the sections "What counts as a harness
   change", "How to use this folder in another project", "Principles" (only the ones
   that apply), "Index", "Adding an entry" and "Entry template".
2. Add one file `docs/harness/H-NNN-<slug>.md` and one index row for each harness
   change already made. If the project has a single-file harness changelog, split it
   this way.
3. Add this rule to the "Rules" section of `AGENTS.md`:

   ```markdown
   - When you change the harness (agent instruction files, hooks, checks, CI gates,
     agent settings), add an entry in `docs/harness/` (see its README).
   ```

4. Copy `.claude/hooks/harness-check.sh`. Adjust its `pathspecs` list to the target
   project's harness files (instruction files, agent settings, CI, lint/type/test
   configs). Make it executable.
5. Register it as a Stop hook in `.claude/settings.json`:

   ```json
   {
     "hooks": {
       "Stop": [
         {
           "hooks": [
             {
               "type": "command",
               "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/harness-check.sh"
             }
           ]
         }
       ]
     }
   }
   ```

6. Add `.claude/harness-log.state` to `.gitignore`.
7. Copy `.claude/skills/harness-log/SKILL.md`.

**How it works.** The hook compares the harness files with the last reviewed commit,
including uncommitted and untracked files. It fingerprints the change set by the path
and content hash of each changed file, so a commit does not change the fingerprint. If
the fingerprint is new, it blocks the stop once and asks Claude to run the skill. It
reports each change set only once, and it skips when `stop_hook_active` is true, so it
cannot loop. The skill classifies the changes, drafts entries, asks the user with a
multi-select question, writes only the approved entries, then runs
`harness-check.sh --mark-reviewed`. Run `/harness-log <git range>` to catch changes
made outside Claude Code.

**Verify.**

- `echo '{}' | .claude/hooks/harness-check.sh` prints a `{"decision":"block",...}`
  JSON line when harness files changed, and prints nothing on a second run.
- After you commit the reported files, the hook still prints nothing.
- After `--mark-reviewed`, the hook prints nothing until a harness file changes again.
- At the end of a Claude Code session that edits a harness file, Claude runs the skill
  and asks which entries to log.

**Sources.** Stop hook input, `decision: "block"` output and `$CLAUDE_PROJECT_DIR`:
https://code.claude.com/docs/en/hooks. Skill location, frontmatter and `$ARGUMENTS`:
https://code.claude.com/docs/en/skills.

**Project-specific details.** The `pathspecs` list covers `AGENTS.md`, `CLAUDE.md`,
`.claude/`, `.mcp.json`, `.agents/`, `skills-lock.json` (added with H-004), `.cursor/`, `.github/`, `.husky/`, `package.json`, ESLint,
Prettier, `tsconfig*.json`, and Vitest/Jest/Playwright configs. It excludes
`docs/harness/`, the state file and `.claude/settings.local.json`.
