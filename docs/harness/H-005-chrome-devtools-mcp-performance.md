# H-005: Measure performance with the Chrome DevTools MCP server

- **Date:** 2026-11-29
- **Type:** Runtime + Guide
- **Applies when:** The project is a web app, and agents measure or compare page
  performance (Core Web Vitals, load time, before/after checks).

**Problem.** The agent had no standard tool for performance checks. In one session it
wrote its own Puppeteer benchmark script and installed `puppeteer-core` for it. Custom
scripts are not reviewed, can have bugs, give only numbers (no trace insights), and
differ from session to session. The Chrome DevTools MCP server was installed only in
one user's config, so the project did not declare it.

**Change.** Declared the Chrome DevTools MCP server in the project `.mcp.json`, pinned to
one version. Added a rule to `AGENTS.md`: measure with its tools, on a production build
with a cold cache, at least 3 runs per version in alternating order, and no custom
benchmark scripts without asking.

**Portable steps.**

1. Check the package: `npm view chrome-devtools-mcp repository.url maintainers`. Expect
   `ChromeDevTools/chrome-devtools-mcp` and Google maintainers.
2. Add the server to the project MCP config, pinned to an exact version. For Claude
   Code, in `.mcp.json`:
   `{"mcpServers":{"chrome-devtools":{"type":"stdio","command":"npx","args":["-y","chrome-devtools-mcp@<version>"]}}}`.
   Other tools use their own file (for example `.cursor/mcp.json`).
3. Add a rule to the shared instruction file (`AGENTS.md`): which tools to use
   (`performance_start_trace`, `performance_analyze_insight`, `emulate`), what to
   measure (production build, cold cache), how many runs (3 or more per version,
   alternating order), and that custom benchmark scripts need the user's approval.
4. Name fixed throttling settings for "mobile" so results compare across sessions (for
   example `emulate` with Slow 4G, CPU 4× slower, a 412×915 mobile viewport).

**Verify.**

- `.mcp.json` lists `chrome-devtools` with the pinned version, and
  `claude mcp list` shows it connected. (If a user-scope server has the same name,
  `claude mcp get` shows the user entry instead.)
- In a new session (after the project MCP approval prompt), the
  `mcp__chrome-devtools__performance_start_trace` tool is available.
- One trace of the home page returns LCP, CLS and TTFB.

**Sources.** Package and tools: https://github.com/ChromeDevTools/chrome-devtools-mcp.
Project MCP scope and `.mcp.json`: https://code.claude.com/docs/en/mcp.

**Project-specific details.** `chrome-devtools-mcp@1.14.0`. The same server also exists
in the user config of the maintainer; the project entry has the same name. Mobile
profile used so far: `emulate` with viewport `412x915x2.625,mobile,touch`,
`networkConditions: "Slow 4G"`, `cpuThrottlingRate: 4`. The rule replaced a per-user
memory note with the same content.

Protected Vercel previews: get access with the Vercel MCP `get_access_to_vercel_url`,
and open each link in its own `isolatedContext` page. A project has only one working
share link at a time: a new link cancels the older one, so measure one preview fully
before you create the link for the next. Check that each trace's URL is the preview,
not `vercel.com/login`.
