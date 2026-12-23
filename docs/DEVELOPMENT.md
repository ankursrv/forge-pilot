# ForgePilot — Development Guide

**Last Updated:** 2026-12-23  
**Status:** Initial (pre-scaffold). Commands below will be updated as the project is implemented.

## 1. Prerequisites (Planned)

- Windows 10/11 64-bit (initial target)
- Git
- Node.js LTS (version to be pinned in Phase 0; recommend Node 20/22 LTS compatible with chosen Electron)
- npm/pnpm/yarn (package manager will be chosen in Phase 0; lockfile will be authoritative)
- Python + Visual Studio Build Tools (may be required for native modules like `node-pty` on Windows)
- NSIS/tooling required by electron-builder for Windows installer builds (CI will install as needed)

## 2. Repository Setup

```powershell
git clone https://github.com/ankursrv/forge-pilot.git
cd forge-pilot
git checkout development
```

> If `development` does not exist yet, create it from `main` locally and push it (only when remote auth is configured).

## 3. Install Dependencies

_Not yet available — project has not been scaffolded._

Planned command (once scaffolded):
```powershell
npm ci
```

## 4. Run in Development

_Not yet available._

Planned command:
```powershell
npm run dev
```

Expected behavior: launches Electron app with React renderer in dev mode.

## 5. Build

_Not yet available._

Planned commands:
```powershell
npm run build
npm run package:win
```

## 6. Lint / Typecheck / Test

_Not yet available._

Planned commands:
```powershell
npm run lint
npm run typecheck
npm test
npm run test:unit
npm run test:integration
npm run test:e2e
```

## 7. Project Structure

See [ARCHITECTURE.md](ARCHITECTURE.md) for the planned layout.

## 8. Branch & Release Workflow

- `development`: all normal work, pushes, CI, prerelease/dev builds.
- `main`: stable only. No direct commits/pushes. Merges/releases only after explicit user approval.
- Never force-push. Never commit secrets.

See [RELEASE.md](RELEASE.md) (to be created during Phase 0/10) for full release procedure.

## 9. Environment / Secrets

- No secrets in source. Use `.env.example` for non-secret config templates when needed.
- Real API keys are configured in-app and stored in OS secure storage.
- GitHub Actions secrets (if required) are configured in GitHub repo settings, not in code.

## 10. Windows Native Module Notes

`node-pty` and some SQLite bindings may require native compilation. If install/build fails:
- ensure Node version matches Electron ABI expectations (use electron-rebuild as configured)
- ensure Windows Build Tools/Python are available
- record the exact error and fix in TASKS.md

## 11. Verified Commands Log

| Date | Command | Result | Notes |
|---|---|---|---|
| 2026-12-23 | `git status` | Pass | Clean `main` working tree |
| 2026-12-23 | `git remote -v` | Pass | `origin=https://github.com/ankursrv/forge-pilot.git` |

This table must be updated when commands are actually verified.
