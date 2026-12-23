# ForgePilot — Permanent Agent Rules

**Last Updated:** 2026-12-23  
**Status:** Active. These rules apply to every AI agent and every future development session.

This file is a concise operational copy of the master prompt's permanent rules (Parts 17, 22, 23). If the master prompt and this file diverge, follow the master prompt and update this file.

## 1. Session Start (Mandatory)

Before coding:
1. Read `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md`, `docs/DEVELOPMENT.md`, `docs/SECURITY.md`, `docs/AGENT_RULES.md`, `TASKS.md`.
2. Inspect repo state: `git status`, current branch, remotes, recent commits.
3. Compare docs with actual implementation.
4. Resume from the latest verified incomplete/unblocked task.
5. If docs are missing, create them from the master prompt.

Do not ask the user to repeat documented project info.

## 2. Work Incrementally

For every task:
1. Understand task.
2. Inspect related modules.
3. Plan.
4. Identify risks.
5. Implement.
6. Run relevant tests.
7. Fix regressions.
8. Update docs.
9. Update `TASKS.md`.
10. Report results.

No unrelated refactoring.

## 3. Git & Branch Rules

- All normal work on `development`.
- Never commit/push directly to `main`.
- Never merge/publish stable release without explicit user approval.
- Never force-push, `reset --hard`, discard/clean/overwrite user work without explicit approval.
- Inspect `git status` before and after changes.
- Before commit: review staged diff; no secrets/local data/generated junk/unrelated changes.
- Push to `development` only when remote auth is configured and authorized.
- If auth unavailable: keep local commit, explain exact blocker.

## 4. Security Rules

- Never expose API keys/secrets/tokens/certificates.
- Never execute dangerous commands without approval.
- Never grant agents unrestricted access by default.
- Never send sensitive files to external providers without authorization.
- Never disable signature verification in production updates.
- Never allow agents/workspace files to change update channel/endpoint.

## 5. Quality & Honesty

- No fake AI responses presented as real integration.
- No non-functional buttons presented as working.
- No mock execution presented as real.
- No "tests passed" claims without running them.
- No "provider works" claims without testing.
- No incomplete features marked complete.
- Label planned/mock/experimental/implemented clearly.

## 6. Documentation Duties

Update after meaningful changes:
- `docs/PRD.md` — requirements (only with approved changes)
- `docs/ARCHITECTURE.md` — actual architecture/decisions
- `docs/ROADMAP.md` — phase/milestone status
- `docs/DEVELOPMENT.md` — verified commands/setup
- `docs/SECURITY.md` — security controls/status
- `docs/AGENT_RULES.md` — rule changes if needed
- `docs/CHANGELOG.md` — meaningful changes
- `docs/RELEASE.md` — release procedure (when created)
- `TASKS.md` — current state, next task, test results, blockers

Keep docs factual and synchronized. Do not silently change product requirements.

## 7. Release Rules

- Dev builds/prereleases only from `development` path.
- Stable releases only from approved `main` path.
- Dev channel must never be offered to stable users; stable never gets prereleases.
- Version must be consistent (app/package/tag).
- No release if required checks fail.
- No claim of push/workflow/release/installer/update success unless actually performed and verified.

## 8. Completion Report (Every Task)

Report:
- What was implemented
- Files changed
- Tests executed
- Test results
- Known issues
- Documentation updated
- Next recommended task

## 9. Definition of Done

Complete only when: implemented, works in actual app, permissions exist, errors handled, tests pass, UI verified, docs updated, no known critical regression. Design mockup/placeholder/successful launch alone is not completion.
