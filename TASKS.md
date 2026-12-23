# ForgePilot — Tasks

**Last Updated:** 2026-12-23  
**Current Phase:** Phase 0 — Planning & Foundation Setup  
**Current Branch:** `development` (local, created from `main`)  
**Remote:** `origin` = `https://github.com/ankursrv/forge-pilot.git`

> Rule: Never mark complete without verification. Keep this file factual.

## Project State Snapshot (Verified)

- Repository inspected: `g:\forge-pilot` contains docs plus an initial Electron/React/TS scaffold (Phase 1 foundation in progress).
- Git branch: `development` (local, from `main`). `main` tracks `origin/main`.
- Remote: `origin` = `https://github.com/ankursrv/forge-pilot.git`.
- Local commits: `c094438`, `eb7dc45`, `e55a305` (docs baseline).
- `development` is **not pushed** to origin yet.
- Real smoke checks passed locally (see "Last Verified Test Results").
- No packaged Windows installer built yet. No GitHub Actions run verified. No release published.

## Phase 0 — Planning & Foundation Setup

### Completed
- [x] Inspect complete repository and Git state.
- [x] Confirm remote and branch state (`main` -> `origin/main`).
- [x] Assess project as empty/unscaffolded (no app code).
- [x] Create permanent documentation baseline (`docs/*`, `TASKS.md`).
- [x] Create local `development` branch from `main`.
- [x] Add baseline `.gitignore`.
- [x] Confirm initial toolchain: Node `v26.15.1`, npm `11.21.3`, git `2.56.1.windows.2`.
- [x] Scaffold Electron + React + TypeScript foundation (electron-vite based).
- [x] Add baseline package scripts (`dev/build/typecheck/test/package:win`).
- [x] Add initial electron-builder config (Windows x64 NSIS target, GitHub publish metadata).
- [x] Add GitHub Actions workflow skeletons (`development-build.yml`, `stable-release.yml`).
- [x] Run install/typecheck/test/build smoke checks and record results.

### In Progress
- [~] Phase 1 desktop foundation hardening (menus, settings persistence, proper app shell behavior).

### Pending (Next)
- [ ] **Push `development` to origin** (requires GitHub auth on this machine; not attempted).
- [ ] Fix Electron binary install in this environment (electron postinstall/install.js did not produce `electron.exe`; packaging/dev launch not verified).
- [ ] Run `npm run dev` smoke launch and verify window opens (blocked until Electron binary is installed).
- [ ] Add ESLint/Prettier config (currently placeholder lint script).
- [ ] Add app menu, IPC validation layer, settings store (SQLite or JSON) and basic theme toggle.
- [ ] Implement Phase 2 editor shell (file explorer + Monaco + tabs) incrementally.
- [ ] Verify CI workflows on GitHub after push.

### Blocked / Needs User Action
- [ ] **GitHub auth for push** — required to push `development`/open PRs; no token should be shared in chat.
- [ ] **Stable release approval** — explicit user approval required before any stable release.
- [ ] **Code signing certificate** (later) — needed for signed installer/SmartScreen trust.
- [ ] **GitHub Actions secrets/settings** (later) — only if needed beyond `GITHUB_TOKEN`.

## Phase 1 — Desktop Foundation (In Progress)
- [x] Secure Electron main/preload/renderer scaffold.
- [x] Minimal typed preload API (`getVersion/getPlatform/getChannel`).
- [x] Renderer shell UI renders branded ForgePilot foundation screen.
- [x] Build pipeline works (`electron-vite build`).
- [ ] App launch smoke test (`electron-vite dev` / packaged app) — **not verified** (Electron binary missing).
- [ ] Application menu / settings / persistence.

## Known Issues
- `development` branch exists locally but has **not been pushed** to `origin`.
- `npm install` completed but Electron/ESBuild postinstall binaries were not installed in this environment (npm reported install scripts not yet covered/allowed). `node_modules/electron/dist/electron.exe` is missing, so app runtime launch/packaging is unverified.
- `npm audit` reports vulnerabilities in current dependency tree (including transitive/dev tooling); needs review/upgrade pass.
- Lint is not configured yet (`npm run lint` is a placeholder).
- Sandbox blocks some `.git` writes; git commands that touch `.git` may require running outside sandbox.
- No automated CI run has been verified on GitHub.

## Last Verified Test Results

| Date | Test/Check | Result | Notes |
|---|---|---|---|
| 2026-12-23 | `git status` / branch / remote / log inspection | PASS | Repo state verified |
| 2026-12-23 | `node --version` | PASS | `v26.15.1` |
| 2026-12-23 | `npm --version` | PASS | `11.21.3` |
| 2026-12-23 | `npm install` | PASS (with warnings) | Dependencies installed; postinstall scripts for electron/esbuild not auto-run/approved in this environment |
| 2026-12-23 | `npm run typecheck` (node + web) | PASS | After fixing env.d.ts import/type issues |
| 2026-12-23 | `npm test` (Vitest) | PASS | 1 smoke test passed (`tests/unit/smoke.test.ts`) |
| 2026-12-23 | `npm run build` | PASS | main/preload/renderer built via electron-vite |
| 2026-12-23 | `npm run dev` / app launch | NOT RUN | Blocked: Electron binary missing (`node_modules/electron/dist/electron.exe`) |
| 2026-12-23 | Windows installer build | NOT RUN | Blocked until runtime/packaging prerequisites verified |

## Next Recommended Task

1. Fix Electron binary install on this machine (approve/run Electron install script in a safe, verified way) and confirm `electron.exe` exists.
2. Run `npm run dev` to smoke-test the actual desktop window; fix any runtime issues.
3. Add ESLint + Prettier + basic CI-safe scripts, then commit scaffold on `development`.
4. Push `development` to origin (if GitHub auth is configured) and verify GitHub Actions dev workflow.
5. Start Phase 2: real app shell layout + file explorer + Monaco editor tabs.
