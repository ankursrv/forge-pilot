# ForgePilot — Release & CI/CD Runbook

**Last Updated:** 2026-12-23  
**Status:** Draft (no release workflows or installer implemented yet)

This document is the authoritative release procedure. It must be updated when workflows/packaging/updater behavior changes.

## 1. Release Principles

- `development` is the only normal integration branch.
- `main` is stable-only. No direct commits/pushes to `main`.
- Stable releases require explicit user approval after reviewing changes, tests, version, and release notes.
- Development builds are prereleases and must never be marked stable/latest.
- Stable builds never receive development prereleases.
- No release is published if required checks fail.
- Never claim a release/push/workflow succeeded unless actually verified.

## 2. Branch Policy

| Branch | Purpose | Allowed changes |
|---|---|---|
| `development` | Active development/testing | Feature/fix commits, PR merges, CI, prerelease builds |
| `main` | Stable production | Only approved merges/releases from reviewed `development` state |

Protection recommendation (when user/GitHub permissions allow): protect `main` from direct pushes and require PR/review/status checks.

## 3. Versioning

- Semantic Versioning: `MAJOR.MINOR.PATCH`.
- Keep version consistent in: `package.json` (`version`), app runtime version, git tag, GitHub Release title/tag, installer metadata.
- Development prerelease tags should include channel/build metadata (exact format decided when packaging is implemented, e.g. `v0.1.0-dev.<build>`).
- Stable tags: `vX.Y.Z`.

## 4. Update Channels

| Channel | Install type | Feed | Receives |
|---|---|---|---|
| `development` | Dev/prerelease installer build | GitHub prereleases (dev channel) | Development prereleases only |
| `stable` | Stable installer build | GitHub stable releases | Stable releases only |

Rules:
- Channel baked into build configuration.
- No silent channel switching.
- User-facing channel change requires explicit supported mechanism (may require installing the other channel's installer).

## 5. GitHub Actions Workflows (Planned)

### 5.1 `development-build.yml`
**Trigger:** push/PR to `development` (and manual dispatch if useful).  
**Jobs:** checkout -> setup Node -> install (lockfile) -> lint -> typecheck -> test -> build -> Windows package (when configured) -> upload artifacts.  
**Release behavior:** may publish prerelease only on explicitly configured dev release path with required credentials; must never publish as stable/latest.  
**Permissions:** least privilege (`contents: read` by default; `contents: write` only for release job when needed).

### 5.2 `stable-release.yml`
**Trigger:** manual `workflow_dispatch` or approved tag/release process from `main` only.  
**Preconditions:** explicit user approval recorded; version/tag verified; on `main`; clean release notes; all checks pass.  
**Jobs:** validate source/version -> checks/tests -> build Windows installer -> publish GitHub Release (not draft only after success) -> upload installer + updater metadata.  
**Permissions:** least privilege; release job gets `contents: write`.

## 6. Required GitHub Settings / Secrets

To be confirmed during implementation. Expected:
- GitHub Actions enabled.
- Workflow permissions allow release job to create releases/assets (or use approved token).
- Default `GITHUB_TOKEN` preferred when sufficient.
- Optional secrets (only if needed): code-signing cert/password (Windows), signing-related env vars. Never store in repo.
- Branch protection/rulesets for `main` (recommended).

## 7. Windows Installer Build (Planned)

- Tool: electron-builder (planned).
- Target: Windows x64 NSIS `.exe`.
- Artifact naming must include product and version.
- Verify artifact exists and is non-zero size; test install/launch on Windows.
- Unsigned builds must be documented as unsigned.

## 8. Auto-Update (Planned)

- electron-updater with GitHub provider.
- Packaged app checks on startup (delayed) and manual "Check for Updates".
- User sees state/progress/release notes and chooses download/install.
- Restart prompt required before install; workspace state preserved.
- Update metadata/assets must include files required by updater (`latest*.yml` / channel equivalent + installer).

## 9. Manual Release Checklist (Stable)

Before any stable release:
- [ ] User explicitly approved this release.
- [ ] All intended changes merged/reviewed on `development`.
- [ ] CI green on target commit.
- [ ] Local/CI tests pass.
- [ ] Version bumped consistently.
- [ ] `docs/CHANGELOG.md` and release notes updated.
- [ ] No secrets in diff/artifacts.
- [ ] Windows installer built and verified.
- [ ] Update from previous stable version tested (when applicable).
- [ ] User data/settings/API keys preserved in upgrade test.
- [ ] Stable workflow/release source is `main`.

## 10. Troubleshooting

Record real issues here as they occur.

| Issue | Cause | Fix |
|---|---|---|
| No releases yet | Project not scaffolded/packaged | Complete Phases 0-1/10 prerequisites |
| (placeholder) |  |  |

## 11. Verification Record

| Date | Action | Result | Notes |
|---|---|---|---|
| 2026-12-23 | Release runbook created | Docs only | No workflows/installer/update implemented or tested yet |
