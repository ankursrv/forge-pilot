# Changelog

All notable ForgePilot changes should be recorded here.

Format: date-based entries with categories (`Added`, `Changed`, `Fixed`, `Security`, `Docs`, `CI`, `Release`).  
Versioning: Semantic Versioning (`MAJOR.MINOR.PATCH`) once releases begin.

## [Unreleased]

### Added
- Initial repository assessment completed (clean repo, `main` branch, remote `origin=https://github.com/ankursrv/forge-pilot.git`, 2 commits).
- Created permanent project documentation baseline: `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md`, `docs/DEVELOPMENT.md`, `docs/SECURITY.md`, `docs/AGENT_RULES.md`, `docs/CHANGELOG.md`, `docs/RELEASE.md`.
- Created `TASKS.md` with Phase 0 status and next steps.
- Added baseline `.gitignore` for Node/Electron/build/secret artifacts.
- Created local `development` branch from `main` for ongoing work.
- Scaffolded Phase 1 foundation (Electron + React + TypeScript + Vite via `electron-vite`): secure main process, preload bridge (`contextBridge`), typed renderer API, basic shell UI, Tailwind/PostCSS config, Vitest smoke test, electron-builder config, and GitHub Actions workflow skeletons (`development-build.yml`, `stable-release.yml`). 

### Changed
- Updated `TASKS.md` to reflect verified Phase 0/1 foundation progress and real test results.

### Fixed
- None.

### Security
- Documented security baseline and non-negotiable rules (Electron hardening, credential isolation, update integrity, no secrets).
- Implemented initial Electron hardening defaults: `contextIsolation: true`, `nodeIntegration: false`, restricted navigation/window-open handling, minimal preload API.

### Docs
- Established master-prompt-derived project memory in repository.
- Added development/release runbooks (initial draft).

### CI
- Added workflow skeletons for development builds and manual-gated stable release (not yet verified on GitHub Actions).

### Release
- No releases published. No installer built/verified yet.
