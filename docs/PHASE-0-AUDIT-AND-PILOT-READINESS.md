# Phase 0 — Baseline Audit and Pilot Readiness

Audit date: 2026-12-28  
Repository: `bygriffins/ExamMate`  
Baseline branch: `main`  
Baseline commit: `5c278666dc50e158bd0666b4c5ce531238c51657`  
Working branch: `phase-0/pilot-readiness-audit`

## Scope and safety

This is a read-only baseline audit recorded on an isolated branch. No application code, production environment variables, database records, licences, or deployments were changed. Do not merge this document as evidence that the product is pilot-ready.

## Confirmed baseline

- Next.js App Router web application with a separate public marketing surface and licensed app workspace.
- Capacitor Android application and an Android APK GitHub Actions workflow.
- Gemini-backed question/photo answering and voice/read-along features.
- Upstash Redis-backed licence and admin services.
- Existing unit/regression tests under `tests/`, with scripts for `npm run typecheck`, `npm test`, and `npm run build`.
- Public routes observed in source: `/`, `/study`, `/download`, and `/app`.
- Current package version: `2.1.13`.
- Production Vercel deployment observed as READY on 2026-12-27, from main commit `5c278666`.

## Release blockers and risks

### P0 — Production health check is failing

The live `/api/health` endpoint returned HTTP 503 on 2026-12-27. Redis connectivity and the required environment-variable presence checks passed, but the endpoint reported that `ADMIN_PASSWORD` is shorter than the required 16 characters.

Required action: the account owner must set a unique password of at least 16 characters in the production Vercel environment, preserve the password securely, redeploy, and verify `/api/health` returns HTTP 200. Do not put the password in Git, this document, chat, or build logs.

### P0 — Full current build/test baseline is not evidenced

The repository contains test and typecheck scripts. A prior release validation note explicitly states that the full test suite and full Next.js production build were not run in that environment. The latest observed Android workflow run for v2.1.13 succeeded, but it is not a substitute for a fresh full web build/test run against the current main commit.

Required action: execute `npm ci`, `npm run typecheck`, `npm test`, and `npm run build` against this exact baseline in a controlled CI environment. Record the logs and fix failures before feature work.

### P1 — Product data foundation is not yet a learning platform

The current application has a device/licence access model, local browser/device storage, and Redis-backed licence/admin records. The inspected source does not establish a first-party student identity system or a durable, cross-device learning-record model for lessons, attempts, mastery and progress.

Required action: map all current stored data and user journeys before selecting an identity/database migration. Preserve existing licence activation and the Android client while introducing any future student identity layer incrementally.

### P1 — Pilot scope must be smaller than the full ecosystem

Do not attempt to launch institutional products, community, marketplace, certificates, payments, or a broad AI tutor in the first pilot.

Proposed first pilot: a small, invited group of individual learners using the existing Study product, with a narrow and clearly defined learning workflow, support channel, feedback capture, and manual monitoring. A richer curriculum/lesson/practice product should only be included after its content accuracy and persistence model are tested.

### P1 — Child-data and curriculum governance

Before enrolling minors or collecting new personal learning records, define age handling, guardian consent where required, data minimisation, retention/deletion, access controls, incident handling, and a privacy notice. Curriculum content needs an identified source, version, reviewer and correction process.

## Phase 0 exit criteria

- [ ] Production `/api/health` returns HTTP 200 after owner-controlled credential remediation.
- [ ] Current main commit passes a fresh `npm ci`, typecheck, full test suite and production build.
- [ ] Existing Android APK workflow and app launch/licence activation are regression-tested on a physical Android device.
- [ ] Existing licence, admin, photo answering, voice, history, settings, update and offline behaviours are documented and regression-tested.
- [ ] Current storage inventory identifies what is local-only, Redis-backed, transient, and recoverable.
- [ ] Pilot cohort, target learner level, curriculum scope, success metrics, support process and stop conditions are agreed.
- [ ] Privacy/child-data review is complete before minors are enrolled or new personal data is collected.

## Change log

- Created this audit record on an isolated branch.
- No application code changed.
- No production deployment triggered.
