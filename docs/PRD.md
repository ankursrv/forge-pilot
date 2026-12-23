# ForgePilot — Product Requirements Document (PRD)

**Version:** 1.0 (Initial)  
**Last Updated:** 2026-12-23  
**Status:** Active  
**Source of Truth:** Master Project Prompt (Parts 1-24)

---

## 1. Product Identity

- **Name:** ForgePilot
- **Tagline:** Your Code. Your Models. Your Agents.
- **Type:** Independent AI-Powered Desktop Code Editor
- **Initial Platform:** Windows 10/11 (64-bit)
- **Future Platforms:** macOS, Linux
- **License/Distribution:** TBD (independent product)

ForgePilot is an independent desktop code editor combining professional code editing, integrated developer tools, multiple AI model providers, and multiple AI agents. It must have its own identity, UI, source code, and architecture. VS Code / Antigravity / Qoder / Cursor / Windsurf are usability references only — no proprietary code, branding, or assets may be copied.

## 2. Core Philosophy

- **ForgePilot = Code Editor + Developer Tools + AI Models + AI Agents.**
- The editor must work independently even when AI functionality is unavailable.
- AI enhances development; it is not required for basic editing.
- Familiar IDE layout so developers can start without learning a new workflow.

## 3. Target Users

- Developers who want a capable desktop code editor with optional AI assistance.
- Users who want to bring their own API keys (BYOK) and/or use local models.
- Teams/individuals wanting multi-agent AI workflows integrated into the editor.

## 4. Product Editions

Both editions share **one codebase** with modular entitlements. Do not create separate codebases.

### 4.1 Basic Edition
**Editor:** File explorer, folder management, multiple tabs, code editing, syntax highlighting, search/replace, basic autocomplete, formatting, keyboard shortcuts, integrated terminal, Git integration, themes, settings, language support.

**Basic AI:** AI chat, model selection, API provider configuration, current file context, selected code context, code explanation, code generation, basic code suggestions.

### 4.2 Pro Edition
Everything in Basic, plus:

**Advanced AI:** Multiple providers/models, advanced routing, model fallback, agent management, custom agents, multi-agent orchestration, project-wide context, codebase indexing, AI debugging/review/testing, multi-file editing, advanced workflows.

**Advanced Dev Tools:** Git diff, AI change review, checkpoints, restore previous AI changes, advanced terminal integration, agent execution history, custom workflows, usage analytics.

### 4.3 Edition Rules
- Keep entitlements modular.
- Do not unnecessarily restrict basic editor functionality.
- Users can connect their own AI API keys.
- Separate product edition limits from provider quotas.
- Do not promise unlimited free AI usage.
- App remains functional without paid subscriptions.

## 5. UI/UX Requirements

### 5.1 Layout
1. **Top Navigation:** App menu (File, Edit, Selection, View, Go, Run, Terminal, Help), workspace info.
2. **Activity Bar:** Explorer, Search, Source Control, Run & Debug, Extensions, AI Agents, AI Models, Settings.
3. **Primary Sidebar:** Selected activity panel.
4. **Main Editor Workspace:** Multiple tabs, split editor, syntax highlighting, code navigation, breadcrumbs, minimap, find/replace, context menus, formatting.
5. **AI Workspace:** Chat, agent selector, model selector, conversation history, context attachments, task progress, agent activity, change summaries, approval requests.
6. **Bottom Panel:** Terminal, Problems, Output, Debug Console, AI execution logs.
7. **Status Bar:** Language, line/col, Git branch, encoding, active model, agent status.

### 5.2 UX Principles
- Professional, clean, consistent spacing.
- Dark and light themes.
- Resizable panels, collapsible sidebars, customizable layouts.
- Keyboard shortcuts, smooth interactions, accessible controls.
- Proper loading states and error messages.
- No visual-only prototype passed off as complete; every implemented control must work.

## 6. Core Functional Requirements

### 6.1 Editor Capabilities
- Languages: JavaScript, TypeScript, HTML, CSS, JSON, Python, Java, C, C++, PHP, SQL, Markdown, YAML.
- LSP-based intelligence where available: autocomplete, diagnostics, hover, go-to-definition, find references, rename symbols, formatting.
- Debugging via compatible debug adapters where practical.
- Monaco Editor initially; editor engine must remain replaceable.

### 6.2 Workspace & Files
- Open folder/workspace, file explorer CRUD, file watchers, search, workspace state.
- Respect `.gitignore` and configurable exclusions.

### 6.3 Terminal
- Integrated terminal (node-pty), multiple sessions, command execution, output, process control.

### 6.4 Git
- Repo detection, branch management, changes, diff, commit, pull/push.

### 6.5 AI Provider Management
Initial targets: OpenAI, Anthropic, Google Gemini, Groq, OpenRouter, Ollama, LM Studio (extensible via adapters).

- Add/remove/edit provider, API key config, secure key storage, validate/test connection.
- Display status, retrieve models, handle errors/rate limits/outages.
- Model metadata: id, name, provider, context window, capabilities (input/output/tools/streaming/vision/reasoning), pricing when available, free-tier availability, local/cloud class.
- Never assume all models support all capabilities.
- Support free-tier cloud models, local open-weight models (Ollama/LM Studio), model fallback when configured.
- Do not hardcode outdated free-tier assumptions.

### 6.6 AI Agent System
- Model != Agent. Agent = model + instructions + context + tools + permissions + execution logic.
- **Built-ins:** Planner, Developer, Debugger, Reviewer, Tester, UI Agent (see master prompt for roles).
- **Custom agents:** create/rename/configure instructions/select model/assign tools/set permissions/save/enable-disable.
- **Orchestration:** task distribution, shared context, agent communication, dependencies, execution status, retry, cancellation, conflict handling, result aggregation.
- Never allow uncontrolled simultaneous edits to the same files.

### 6.7 AI Tool System (Modular Registry)
- File tools: read/create/edit/delete/rename/list/search files/search contents.
- Code tools: read selection, analyze file, find symbols, search references, apply patches, generate diffs.
- Terminal tools: execute/read output/stop/check status.
- Git tools: status/diff/log/branch/commit (commit requires approval).
- Project tools: detect frameworks, read package config, detect deps/build/test commands.
- Every tool defines: input/output schema, permission requirements, error handling, timeout, audit logging.

### 6.8 Codebase Understanding
- Workspace scanning, project/symbol indexing, dependency/framework detection, semantic search (where supported), relevant file retrieval, context selection/limits, exclusion rules.
- Never auto-send entire project to cloud providers.
- Exclude sensitive files (`.env`, credentials, private keys) by default.
- Clearly inform users when project content is sent to external AI services.

### 6.9 Change Management
- Change previews, added/removed line highlighting, accept/reject (per-file), undo, checkpoints, restore, modification history, external file change detection, conflict handling.
- Checkpoints before risky multi-file changes.
- Never silently overwrite user modifications.

## 7. Security Requirements (Non-Negotiable)

- **Electron:** context isolation, disabled renderer Node integration, secure preload bridge, validated IPC, restricted external navigation, secure app boundaries.
- **API keys:** OS-supported secure credential storage, no hardcoded secrets, no unnecessary renderer exposure, no credentials in logs.
- **AI:** treat external content as untrusted, protect against prompt injection, restrict tools, require approvals for risky operations, audit logs.
- **Terminal:** no unrestricted command execution by default; require approval for destructive commands; show command details; allow cancellation.
- **Privacy:** local-only model support, configurable file exclusions, clear cloud data transmission disclosure, history management, no unnecessary telemetry.
- **Updates:** HTTPS only, updater signature/integrity verification in production, no arbitrary update URLs from untrusted content/agents, no agent/project-file control of update channel/endpoint.

## 8. Data & Storage

- SQLite for structured app data (settings, recent workspaces, providers, model metadata, agents, conversations, tasks, execution history, usage, checkpoint metadata).
- Project files remain in original directories; never unnecessarily duplicate workspaces.
- Schema migrations required.
- User data stored outside install directory; updates must not delete/reset user data.

## 9. Release, Distribution & Auto-Update

- **Branches:** `development` (all work) and `main` (stable, protected by policy). No direct commits/pushes to `main`. Stable releases require explicit user approval.
- **CI/CD:** GitHub Actions workflows for development build/prerelease and stable release (separate). Lint/typecheck/test/build gates. Windows 64-bit installer artifact.
- **Installer:** Real installable Windows `.exe` (NSIS or equivalent via electron-builder), proper identity/version/icon, install/uninstall, stable app data locations.
- **Auto-update:** Real in-app updater (electron-updater or compatible) via GitHub Releases feed. Two isolated channels: `development` (prerelease only) and `stable` (stable only). Never cross channels. User-controlled download/install, real progress, restart prompt, workspace state preservation. No fake update UI.
- **Versioning:** SemVer (`MAJOR.MINOR.PATCH`), consistent across app/package/tag.
- **Signing:** Do not fake signing. Document unsigned state/SmartScreen implications until cert is configured.

## 10. Testing Requirements

- Unit, integration, and E2E tests. Security testing for keys/permissions/IPC/workspace/AI tool access.
- Release-specific tests: channel isolation, update flow, metadata failure handling, version consistency, release gates.
- A phase is complete only when acceptance criteria pass. Never claim tests passed without running them.

## 11. Definition of Done

A feature is complete only when: implemented, works in the actual app, required permissions exist, errors handled, tests pass, UI behavior verified, docs updated, no known critical regression remains. Mocks/placeholders are not complete features.

## 12. Out of Scope (Initial)

- macOS/Linux packaging (future).
- Cloud-hosted ForgePilot accounts/sync.
- Telemetry/analytics beyond local usage analytics (and only with clear disclosure).
- Copying proprietary VS Code source/branding/assets.

## 13. Open Decisions (Tracked)

- Exact UI component library (Tailwind vs. alternative) — decide in Phase 0.
- State management (Zustand recommended) — confirm in Phase 0.
- Packaging tool (electron-builder recommended) — confirm in Phase 0.
- LSP integration depth per language for MVP.
- Semantic search/indexing approach (local embeddings vs. lightweight index) — Phase 8.
- Code signing certificate — user-provided, documented when available.
- Licensing model for the product.

These must be resolved and recorded in [ARCHITECTURE.md](ARCHITECTURE.md) / [TASKS.md](../TASKS.md) when decided.
