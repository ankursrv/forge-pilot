# ForgePilot — Tasks

**Last Updated:** 2026-12-24  
**Current Phase:** Phase 2 — Core Editor (in progress)  
**Current Branch:** `development` (local)  
**Remote:** `origin` = `https://github.com/ankursrv/forge-pilot.git`

## Phase 1 — Desktop Foundation (Completed ✅)

- [x] Secure Electron main/preload/renderer scaffold.
- [x] Minimal typed preload API (`getVersion/getPlatform/getChannel`).
- [x] Renderer shell UI (topbar, activity bar, sidebar, editor area, status bar).
- [x] Build pipeline works (`electron-vite build`).
- [x] Tests pass (`vitest run`).

## Phase 2 — Core Editor (In progress)

### Completed (verified)
- [x] `monaco-editor` dependency added (package.json/package-lock updated). Local workaround used because `npm install` fails in this environment with npm/semver `Invalid Version`; packages were extracted into gitignored `node_modules/`.
- [x] Monaco editor component (`src/renderer/features/editor/MonacoEditor.tsx`).
- [x] Editor tabs/workspace (`editorTabs.ts`, `EditorWorkspace.tsx`, `EditorFeature.tsx`) with new/close, dirty indicator, in-memory save, basic shortcuts.
- [x] Real file-system foundation via secure IPC (main owns FS access; renderer uses preload API only):
  - `src/main/services/fileService.ts` — open folder dialog, read workspace tree, read/write, Save As, create/rename/delete, text search (workspace-root path guard).
  - `src/main/index.ts` — IPC handlers for workspace/tree/file/search operations.
  - `src/preload/index.ts` + `src/renderer/env.d.ts` — typed bridge.
  - `src/renderer/App.tsx` — Explorer (open/refresh/tree/open/save/save-as/new/rename/delete) + Search panel (text search, open result).
- [x] Unit tests for tab logic (`tests/unit/editorTabs.test.ts`) and smoke test.

- [x] Settings persistence (`src/main/services/settingsService.ts` → JSON in `userData`) + workspace/tabs restore on startup (`workspace:setRoot`, `settings:get/set` IPC; `src/renderer/lib/workspaceState.ts`).

- [x] File watcher / explorer auto-refresh on external changes (`fs.watch` in main → `workspace:changed` event → debounced tree refresh; `onWorkspaceChanged` in preload).

### Still pending for Phase 2
- [ ] Split editor view.
- [ ] User-configurable settings UI.
- [ ] Better editor UX (breadcrumbs, minimap toggle, go-to line, etc.).

### Completed in Phase 2 (this session, continued)
- [x] Replace-in-files (`shared/textSearch.ts` pure helper, `fileService.replaceAll`, `workspace:replaceAll` IPC, Search panel replace input + "Replace All" with confirmation and open-tab reload).
- [x] Command palette (`src/renderer/components/CommandPalette.tsx`, `src/renderer/lib/commands.ts`, Ctrl+Shift+P, filterable command list).

## Phase 3+ (Planned, not started)
- Terminal (node-pty/xterm), Git UI, formatting/LSP, problems/output.
- AI provider adapters/config/secure credential storage (no keys in code).
- AI chat/coding assistant, agent engine, multi-agent, code intelligence, pro features.
- Packaging/release hardening.

## Cross-Cutting Rules
- No hardcoded API keys or secrets.
- AI features deferred; editor must work without AI.
- Renderer has no Node/privileged FS access; FS goes through main IPC.
- No fake completion claims.

## Known Issues / Notes
- `npm install` fails in this environment (`TypeError: Invalid Version` from npm semver) — dependency install not reproducible here without workaround.
- `development` branch is local only (not pushed).
- Lint script is placeholder.
- Untracked pre-existing files remain untouched: `STATUS_REPORT.md`, `STATUS_SUMMARY.md`, `STATUS_UPDATE.md`, `install_err.txt`, `install_out.txt`, `eslint.config.js`, `prettier.config.mjs`.

## Last Verified
- 2026-12-24: `npm run typecheck` PASS
- 2026-12-24: `npm test` PASS (2 files, 6 tests)
- 2026-12-24: `npm run build` PASS
- 2026-12-24: no hardcoded key/secret patterns found in `src/`