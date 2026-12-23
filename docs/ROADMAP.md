# ForgePilot — Roadmap

**Last Updated:** 2026-12-23  
**Status:** Phase 0 in progress (assessment/planning)

This roadmap follows the master prompt (Parts 15, 21-24). Phases are sequential; do not build everything at once. A phase is complete only when its acceptance criteria pass and docs/tests are updated.

## Status Legend
- [ ] Not started
- [~] In progress
- [x] Complete (verified)
- [!] Blocked

---

## Phase 0 — Planning & Foundation Setup
**Goal:** Understand repo, validate stack, create docs, establish safe development workflow.

- [x] Inspect repository and Git state.
- [x] Confirm branch/remote (`main` tracks `origin/main`).
- [~] Create permanent project documentation.
- [ ] Evaluate/confirm dependency choices (Electron, builder, updater, test stack, SQLite binding, terminal).
- [ ] Define initial project structure and scaffolding plan.
- [ ] Initialize Node/Electron/React/TypeScript project on `development` branch.
- [ ] Add lint/typecheck/test scripts (minimal passing baseline).
- [ ] Add GitHub Actions workflow skeletons (dev/stable) with safe defaults.
- [ ] Document verified local commands.

**Acceptance criteria:**
- Docs exist and reflect real repo state.
- Stack choices recorded with rationale.
- `development` branch exists locally/remotely for ongoing work.
- Project installs and basic lint/typecheck/test/build commands run (once scaffolded).
- No secrets committed.

## Phase 1 — Desktop Foundation
**Goal:** Launchable secure Electron app shell.

- [ ] Electron main/preload/renderer scaffold.
- [ ] Secure BrowserWindow defaults (contextIsolation on, nodeIntegration off).
- [ ] Minimal preload API + typed IPC.
- [ ] App window lifecycle, single instance, basic menus.
- [ ] Basic settings persistence.
- [ ] Basic light/dark theme shell.
- [ ] App launches on Windows dev environment.

**Acceptance criteria:**
- `npm run dev` (or documented equivalent) launches app.
- Renderer has no Node integration.
- IPC channels validated.
- Basic smoke test passes.

## Phase 2 — Core Editor
- [ ] Activity bar + sidebar + editor workspace layout.
- [ ] File explorer / open folder.
- [ ] Monaco editor integration.
- [ ] Tabs, split editor, dirty state, save.
- [ ] Search/replace.
- [ ] Syntax highlighting, minimap, breadcrumbs.
- [ ] Keyboard shortcuts and themes.

**Acceptance criteria:** User can open folder, browse files, edit/save files, use tabs/split/search.

## Phase 3 — Developer Tools
- [ ] Integrated terminal (node-pty + xterm.js).
- [ ] Multiple terminal sessions.
- [ ] Git status/diff/branch/commit basics.
- [ ] Formatting.
- [ ] LSP integration (initial languages).
- [ ] Problems/Output panels.

**Acceptance criteria:** Terminal runs commands; Git status/diff visible; basic LSP diagnostics work.

## Phase 4 — AI Providers
- [ ] Provider adapter interface + registry.
- [ ] Provider config UI.
- [ ] Secure credential storage.
- [ ] Model selection + connection test.
- [ ] Streaming responses.
- [ ] Error/rate-limit handling.
- [ ] Usage tracking.
- [ ] Ollama/LM Studio local support.

**Acceptance criteria:** At least one cloud provider and one local provider can be configured and used for a real request (with user-provided credentials/setup).

## Phase 5 — AI Coding Assistant
- [ ] AI chat panel.
- [ ] Conversation history.
- [ ] File/selection context attachment.
- [ ] Code generation/explanation.
- [ ] File modification proposals + diff preview.
- [ ] Accept/reject changes.

**Acceptance criteria:** User can ask AI about selected code and apply/reject a proposed edit safely.

## Phase 6 — Agent Engine
- [ ] Agent schema + storage.
- [ ] Tool registry + permissions.
- [ ] Task lifecycle + logs.
- [ ] Single-agent execution.
- [ ] Cancellation/timeouts/audit.

**Acceptance criteria:** Built-in agent can perform a scoped task using approved tools with visible logs.

## Phase 7 — Multi-Agent
- [ ] Planner/Developer/Debugger/Reviewer/Tester/UI agents.
- [ ] Delegation + shared context.
- [ ] Conflict management / file locks.
- [ ] Progress UI.

**Acceptance criteria:** Planner can delegate a small task to Developer/Reviewer with controlled file edits.

## Phase 8 — Code Intelligence
- [ ] Workspace scanning/indexing.
- [ ] Symbol/dependency analysis.
- [ ] Context retrieval for AI.
- [ ] Exclusion/sensitive-file rules enforced.

**Acceptance criteria:** AI can answer project-aware questions using indexed context without sending excluded/sensitive files.

## Phase 9 — Pro Features
- [ ] Checkpoints/restore.
- [ ] Advanced diff/change review.
- [ ] Custom agents.
- [ ] Model routing/fallback.
- [ ] Custom workflows.
- [ ] Usage analytics.

**Acceptance criteria:** Risky multi-file agent edit creates checkpoint and can be restored.

## Phase 10 — Release, CI/CD & Auto-Update
- [ ] GitHub Actions dev/stable workflows (real, tested).
- [ ] Windows NSIS installer (`.exe`) built.
- [ ] electron-updater integration with stable/development channels.
- [ ] In-app update UI + real download/install flow.
- [ ] Update/state preservation tests.
- [ ] Code signing support documented (and enabled when cert available).
- [ ] Release docs/runbook.
- [ ] Release candidate.

**Acceptance criteria:**
- Dev prerelease published from `development` path only (when configured).
- Stable release published only from approved `main` release path.
- Packaged app checks correct channel, shows real update state, downloads/installs update, preserves user data.
- No secrets in repo/logs/artifacts.

## Cross-Cutting Milestones (All Phases)
- Security controls enforced from Phase 1 onward.
- Tests added with each feature.
- Docs/TASKS/CHANGELOG updated after meaningful changes.
- No fake completion claims.
- No direct pushes to `main`; no stable release without explicit user approval.
