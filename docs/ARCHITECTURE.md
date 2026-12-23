# ForgePilot — Architecture

**Version:** 0.1 (Initial / Planned)  
**Last Updated:** 2026-12-23  
**Status:** Planning baseline — no application code implemented yet.

This document describes the intended architecture and will be updated to reflect the **actual** implementation as the project evolves. Planned vs. implemented items are labeled explicitly.

---

## 1. Architecture Goals

- Modular, maintainable, testable desktop application.
- Clear separation: desktop shell / renderer UI / backend services / AI / agents / security.
- Editor works without AI. AI/agent features are additive.
- One codebase for Basic and Pro entitlements.
- Secure by default (Electron hardening, credential isolation, tool permissions).
- Replaceable editor engine (Monaco initially).
- Extensible AI provider/agent/tool system via adapters/registries.

## 2. Technology Stack (Planned)

| Component | Planned Choice | Status | Notes |
|---|---|---|---|
| Desktop shell | Electron | Planned | Latest stable compatible version at implementation time |
| Frontend | React | Planned | |
| Language | TypeScript | Planned | End-to-end where practical |
| UI styling | Tailwind CSS | Planned (confirm Phase 0) | Evaluate against component needs |
| Code editor | Monaco Editor | Planned | Keep engine replaceable behind interface |
| Backend/runtime | Node.js (Electron main + services) | Planned | |
| State management | Zustand | Planned (confirm Phase 0) | Lightweight, modular stores |
| Database | SQLite | Planned | Via a maintained Node binding (e.g. better-sqlite3) evaluated in Phase 0 |
| Terminal | node-pty | Planned | Requires native build toolchain on Windows |
| Git | simple-git or direct git CLI wrapper | Planned | Evaluate in Phase 3 |
| AI providers | Custom adapter architecture | Planned | Per-provider adapters |
| Agent engine | Custom modular engine | Planned | OpenCode integration evaluated later if compatible |
| Packaging | electron-builder | Planned (confirm Phase 0) | For NSIS `.exe` + GitHub Releases publish |
| Auto-update | electron-updater | Planned (confirm Phase 0) | Requires compatible packaging/feed |
| Unit/integration tests | Vitest | Planned | |
| E2E tests | Playwright | Planned | Electron E2E support to be validated |
| Lint/format | ESLint + Prettier | Planned | |

**Dependency policy:** evaluate before adding; use stable compatible versions; no unnecessary libraries; no competing packaging systems; document major decisions.

## 3. High-Level Structure (Planned)

```
forge-pilot/
  .github/workflows/        # CI/CD (development-build, stable-release)
  docs/                     # Permanent project documentation
  resources/                # Icons, installer assets
  scripts/                  # Build/release helper scripts (if needed)
  src/
    main/                   # Electron main process
      index.ts              # App entry, lifecycle
      window.ts             # BrowserWindow management
      menu.ts               # Application menu
      ipc/                  # IPC handlers (validated)
      services/             # Main-process services (db, settings, updater, security)
      updater/              # Auto-update service
    preload/                # Secure preload bridge (contextBridge)
      index.ts
      api.ts                # Typed, minimal API exposed to renderer
    renderer/               # React UI
      main.tsx
      App.tsx
      components/           # Shared UI components
      features/             # Feature modules (editor, explorer, terminal, git, ai, agents, settings)
      stores/               # Zustand stores
      styles/
      hooks/
      lib/
    shared/                 # Shared types/constants (no Node/Electron-specific imports)
      types/
      constants/
      ipc-channels.ts
  tests/
    unit/
    integration/
    e2e/
  electron-builder.yml      # Packaging config (planned)
  package.json
  tsconfig*.json
  TASKS.md
```

This structure is a starting point; actual layout will be recorded here when implemented.

## 4. Process & Security Boundaries

### 4.1 Electron Main Process (trusted)
Responsibilities: window lifecycle, native menus/dialogs, OS integration, secure IPC handlers, database access, credential storage, updater, terminal process management, Git/process execution with permission checks.

### 4.2 Preload (narrow bridge)
- Runs with context isolation enabled.
- Exposes a minimal, typed API via `contextBridge`.
- No raw `ipcRenderer` exposure. No Node primitives exposed to renderer.
- Every IPC channel is explicitly defined and validated.

### 4.3 Renderer (untrusted UI)
- React app. No Node integration.
- Communicates only through preload API.
- Treats all external/AI-provided content as untrusted (no unsafe HTML execution).

### 4.4 Security Controls (must be enforced)
- `contextIsolation: true`, `nodeIntegration: false`, `sandbox` enabled where compatible.
- Validate IPC sender and payload schema.
- Restrict navigation/window creation; block unexpected external origins.
- CSP for renderer where compatible.
- No secrets in renderer state/logs.

## 5. Core Modules

### 5.1 Desktop Module (`src/main`)
- Window creation/restore, single-instance handling, app lifecycle.
- Application menu (File/Edit/Selection/View/Go/Run/Terminal/Help) with role-based + custom actions.
- Native dialogs (open folder/file, save, message).
- Secure IPC registration.

### 5.2 UI Module (`src/renderer`)
- Shell layout: activity bar, primary sidebar, editor area, AI workspace, bottom panel, status bar.
- Resizable/collapsible panels, theme (dark/light), keyboard shortcuts.
- Feature panels: Explorer, Search, Source Control, Run/Debug, Extensions (placeholder until real), AI Agents, AI Models, Settings.

### 5.3 Editor Module
- Monaco integration behind an editor service interface.
- Tabs, split views, dirty state, save/revert, encoding/EOL awareness.
- Syntax highlighting, minimap, breadcrumbs, find/replace, formatting.
- LSP client integration (Phase 3+).

### 5.4 Workspace Module
- Open folder, file tree, create/rename/delete, file watcher, recent workspaces.
- Search in files (respect excludes).
- Workspace state persistence (open tabs, layout) in app data.

### 5.5 Terminal Module
- node-pty backed PTY sessions in main process.
- Renderer terminal UI (xterm.js planned) connected via IPC stream.
- Multiple sessions, kill/restart, shell detection (PowerShell/cmd on Windows).

### 5.6 Git Module
- Repo detection, status, branch, diff, stage/unstage (scoped), commit (approval-gated for agent), pull/push.
- Git output surfaced in Source Control panel.

### 5.7 AI Core Module
- **Provider adapters:** common interface (`listModels`, `validate`, `chat/stream`, `capabilities`).
- **Model registry:** normalized model metadata + capability flags.
- **Request pipeline:** context assembly -> provider call -> streaming -> tool-call handling -> response.
- **Credential access:** main-process only, via secure storage service.
- **Usage tracking:** token/request counts per provider/model (local DB).

### 5.8 Agent Engine Module
- Agent schema (id, name, role, instructions, model, tools, permissions, enabled).
- Task lifecycle: queued -> running -> waiting-approval -> completed/failed/cancelled.
- Tool registry with schema validation, permission checks, timeouts, audit log.
- Orchestrator for multi-agent plans; file-lock/conflict strategy to prevent concurrent same-file edits.

### 5.9 Security Module
- Credential storage abstraction (Windows Credential Manager / DPAPI-backed via keytar or Electron safeStorage; evaluated Phase 0).
- Permission service (file scope, terminal, git, network/provider).
- Audit log for tool/agent actions.
- Sensitive-file default exclusions.

### 5.10 Database Module
- SQLite in app data directory.
- Migrations on startup.
- Tables (planned): settings, workspaces, providers, models, agents, conversations, messages, tasks, task_runs, tool_audits, usage, checkpoints/checkpoint_files.

### 5.11 Updater Module
- electron-updater (planned) integrated in main process.
- Channel-aware config (`stable` / `development`).
- IPC surface for renderer: get status, check, download, install, get version/channel.
- State machine: idle/checking/available/downloading/downloaded/not-available/error.
- No renderer-initiated arbitrary URL/feed changes.

## 6. AI Provider Adapter Interface (Planned)

```ts
interface ProviderAdapter {
  id: string;
  displayName: string;
  validateConfig(config): Promise<ValidationResult>;
  listModels(config): Promise<ModelInfo[]>;
  createChatStream(request): AsyncIterable<ChatEvent>; // normalized events
  supports(feature: Capability): boolean;
}
```

Normalized chat events: `text_delta`, `tool_call`, `tool_result`, `usage`, `error`, `done`.
Adapters handle provider-specific wire formats; AI Core consumes normalized events.

## 7. Tool Registry Contract (Planned)

```ts
interface ToolDefinition<TIn, TOut> {
  name: string;
  description: string;
  inputSchema: JsonSchema;
  permission: PermissionKind;
  timeoutMs: number;
  execute(input: TIn, ctx: ToolContext): Promise<TOut>;
}
```

All tool executions: validate input -> check permission -> run with timeout -> audit log -> return structured result.

## 8. Data Storage

- **App data (Windows):** `%APPDATA%/ForgePilot/` (Electron `app.getPath('userData')`) for DB, logs, cache, session state.
- **Secure credentials:** OS credential store / safeStorage-encrypted secrets (never plain-text in DB).
- **Workspace files:** never copied/moved by default; edits apply in place.
- **Checkpoints:** metadata in DB; changed file snapshots stored in app data checkpoint store (scoped, size-limited).

## 9. Auto-Update Architecture (Planned)

- **Feed:** GitHub Releases (provider `github` for electron-updater).
- **Stable channel:** reads non-prerelease releases only.
- **Development channel:** reads prereleases tagged for development channel.
- **Build config:** channel baked into build (`APP_CHANNEL=stable|development`) plus app version; runtime uses only supported channel values.
- **Flow:** startup delayed check -> check feed -> notify available -> user downloads -> verify -> prompt restart -> install on quit/restart -> preserve state.
- **Safety:** no auto-install without user consent to restart; no silent channel switch; no downgrade corruption; migration-safe DB.

## 10. CI/CD Architecture (Planned)

- `development-build.yml`: push/PR to `development` -> install/lint/typecheck/test/build -> upload artifacts; prerelease publish only on configured development release path (never `latest` stable).
- `stable-release.yml`: manual dispatch or approved tag flow from `main` only -> full checks/build -> publish stable GitHub Release + installer + updater metadata.
- Least-privilege workflow permissions; no secrets in logs.

## 11. Key Architectural Decisions (Record)

| Date | Decision | Rationale | Status |
|---|---|---|---|
| 2026-12-23 | Use Electron + React + TS + Monaco as initial stack | Matches PRD; mature ecosystem; Windows desktop support | Accepted (planned) |
| 2026-12-23 | One codebase with modular entitlements | PRD requirement; reduces drift | Accepted |
| 2026-12-23 | Adapter-based AI providers and tool registry | Extensibility + testability | Accepted |
| 2026-12-23 | GitHub Releases + electron-updater for updates | Standard Electron path; supports channels/prereleases | Planned (validate Phase 0/10) |
| 2026-12-23 | SQLite for local structured data | Lightweight, local, migration-friendly | Accepted (planned) |

Add new decisions here as they are made.
