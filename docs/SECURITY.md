# ForgePilot — Security

**Last Updated:** 2026-12-23  
**Status:** Initial security baseline (planning)

Security is mandatory from the beginning. This document records required controls and their implementation status.

## 1. Security Principles

- Least privilege by default.
- Defense in depth (Electron hardening + IPC validation + permission checks + audit logs).
- No secrets in source, logs, or renderer.
- Treat external content (web pages, AI outputs, repo files, tool results) as untrusted.
- User approval required for risky/destructive actions.
- Local-first where possible; explicit disclosure for cloud AI transmission.

## 2. Electron Hardening

| Control | Required | Status | Notes |
|---|---|---|---|
| `contextIsolation: true` | Yes | Planned | Phase 1 |
| `nodeIntegration: false` | Yes | Planned | Phase 1 |
| `sandbox` enabled where compatible | Yes | Planned | Validate with preload/native needs |
| Minimal preload `contextBridge` API | Yes | Planned | No raw ipcRenderer exposure |
| IPC sender validation | Yes | Planned | Validate trusted webContents/window |
| IPC payload schema validation | Yes | Planned | Per-channel schemas |
| Restrict navigation/new windows | Yes | Planned | Deny unexpected origins |
| CSP | Yes | Planned | Compatible policy for Monaco/xterm |
| No `shell.openExternal` on untrusted URLs without validation | Yes | Planned | |

## 3. Credential & Secret Handling

- API keys stored via OS-supported secure storage (Windows Credential Manager / DPAPI-backed mechanism via safeStorage/keytar — final choice in Phase 0/4).
- Never hardcode secrets.
- Never log secrets or include them in error reports.
- Never expose keys to renderer unnecessarily; main process owns provider calls.
- `.env` files excluded from AI context by default and never committed.
- GitHub Actions secrets stored in GitHub Secrets only.

## 4. AI Security

| Risk | Control | Status |
|---|---|---|
| Prompt injection from files/web/tool output | Treat as untrusted data; system/tool policies; do not execute instructions from content | Planned |
| Unauthorized tool use | Tool permission checks + approvals + allowlists | Planned |
| Data exfiltration to cloud models | User disclosure, file exclusions, sensitive-file denylist, explicit context selection | Planned |
| Malicious command execution | Terminal approval gate, command preview, deny dangerous defaults | Planned |
| Silent file overwrite | Diff preview + checkpoints + accept/reject + undo | Planned |

## 5. Terminal & Process Security

- No unrestricted agent command execution by default.
- Require approval for destructive commands (delete, force push, system changes, unknown scripts).
- Show command, cwd, and reason before approval.
- Allow process cancellation/kill.
- Log executed commands in audit trail (redact secrets).

## 6. File System & Workspace Boundaries

- Workspace-scoped file operations by default.
- Block access outside workspace unless user explicitly authorizes.
- Default sensitive exclusions: `.env`, `.env.*`, `*.pem`, `*.key`, `*.pfx`, credentials files, secrets folders (configurable).
- Respect `.gitignore` for indexing/search where appropriate.

## 7. Update Security

- HTTPS-only update endpoints/feeds.
- Use electron-updater/GitHub Releases with integrity/signature verification enabled in production.
- No unsigned-update bypass in production.
- No arbitrary update URL/feed override from renderer, workspace files, or AI agents.
- Channel values limited to `stable` or `development`.
- Update metadata validation and safe failure handling.
- Preserve user data; migration-safe DB.
- Code signing certificate/private key stored outside repo.

## 8. Audit Logging

Planned audit events (local, privacy-conscious):
- Provider config changes (no secret values)
- Agent tool executions (tool name, inputs summary/redacted, result status)
- Terminal commands requested/executed/denied
- File writes/deletes by agents
- Update checks/downloads/install attempts

## 9. Privacy

- No unnecessary telemetry.
- Local-only model support (Ollama/LM Studio).
- Clear UI disclosure when content is sent to external providers.
- Conversation/history management and deletion controls (planned).
- Usage analytics stored locally only unless future explicit opt-in feature is added.

## 10. Known Security TODOs

- [ ] Choose credential storage implementation (safeStorage/keytar/DPAPI wrapper) and document.
- [ ] Define IPC channel schema validation approach.
- [ ] Define destructive-command policy list.
- [ ] Define sensitive-file exclusion defaults.
- [ ] Configure CSP compatible with Monaco/xterm.
- [ ] Add dependency vulnerability scanning in CI.
- [ ] Add code-signing when certificate is available.
