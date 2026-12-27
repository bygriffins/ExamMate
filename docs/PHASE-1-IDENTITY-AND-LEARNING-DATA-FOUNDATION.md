# Phase 1 — Student Identity and Learning Data Foundation (Design Gate)

Date: 2026-12-28  
Baseline: `main@5c278666dc50e158bd0666b4c5ce531238c51657`  
Working branch: `phase-0/pilot-readiness-audit`

## Purpose

Define the smallest safe path from ExamMate's existing single-device licensed study reader to a student learning product with durable identity and learning records. This document records the design and development implementation gate. The initial Supabase schema is now applied to the isolated synthetic-data development project; application sign-in and learner workflows remain unimplemented.

## Verified current state

- `/app` mounts the existing app shell.
- `src/components/App.tsx` gates entry through `LicenseService.checkLocalBinding()`; the app supports valid/offline/stale/locked states.
- `src/components/Activation.tsx` activates a student using a licence key and contains a hidden owner sign-in mode.
- `src/lib/storage.ts` is a JSON wrapper over browser `localStorage`, swallowing storage errors.
- `src/lib/settings.ts` persists preferences, up to 20 history items, and resume state through that local storage wrapper.
- `server/store.ts` persists licence records, device claims, admin auth state and rate-limit counters in Upstash Redis.
- No relational learning-data schema, student account model, lesson catalogue, assessment attempt model, or cross-device progress API was found in the inspected source tree.

## Non-negotiable compatibility rules

1. Do not remove or change existing licence activation, device binding, transfer cooldown, offline validation, owner access, or existing APK update behaviour as part of the identity foundation.
2. Do not migrate or delete existing local history, resume data, settings or Redis licence records without an explicit, tested migration and recovery plan.
3. Do not put Gemini credentials, admin secrets, Redis credentials, signing secrets or privileged tokens in client-side code.
4. Do not create student profiles from a licence key alone. A licence is an entitlement/device activation mechanism, not a durable identity proof.
5. Do not enrol minors or collect new personal learning records until age handling, guardian consent where required, privacy notice, retention/deletion and access controls have been reviewed.
6. Do not add payments, school dashboards, public community, marketplace or certificates to the first student pilot.

## Recommended incremental architecture

Keep the current Next.js application as a modular monolith. Do not introduce microservices.

- **Identity module:** student account identifier, verified contact method, session lifecycle, account recovery and account deletion.
- **Entitlement module:** preserve the existing licence service as a separate capability. Later, connect account entitlements to licences without conflating account identity and device binding.
- **Learning module:** curriculum version, subject, topic, lesson, content version, question, assessment, attempt, response and progress.
- **Content governance module:** source, author/reviewer, review state, version, publication timestamp and correction history.
- **AI module:** server-only provider adapter; curriculum-grounded prompts; clear uncertainty; no client-held provider secret.
- **Analytics module:** aggregate, minimise and separate product telemetry from identifiable student records.

A relational database is the preferred candidate for linked learning records and integrity constraints. Supabase Postgres + Supabase Auth is the approved learning-data platform. Select the project region only after comparing measured Kenya-facing latency and reviewing data-transfer implications, backups, access control, migration/export, and the existing deployment environment. Redis remains suitable for short-lived rate limits, caching and existing licence operations; it should not become the canonical store for a growing relational learning history.

## Proposed minimum logical records

- `StudentAccount`: stable internal ID, verified login identifier, account status, timestamps.
- `ConsentRecord`: subject/account reference, guardian relationship where applicable, consent version, purpose, status, timestamp and withdrawal record. Store only what is necessary.
- `Entitlement`: account reference, entitlement type, status, source and validity window. Keep licence device-binding records distinct.
- `Curriculum`: jurisdiction, curriculum name, version, effective dates and source.
- `Subject`, `Topic`, `LearningResource`: curriculum references, ordering and publication state.
- `Question`, `QuestionOption`, `Explanation`: content version, source/reviewer and answer rationale.
- `Assessment`, `AssessmentItem`, `Attempt`, `Response`: immutable attempt snapshots and timestamps.
- `LearningProgress`: account/resource reference, status, last activity and measured mastery evidence.
- `AuditEvent`: security-sensitive changes, actor, action, target and timestamp; exclude secrets and unnecessary question content.

These are conceptual entities, not a committed schema. The first pilot may need only a small subset.

## Pilot learning workflow

The first useful end-to-end learning loop should be narrow:

1. Learner opens the existing Study product.
2. Learner selects a curated subject/topic or a clearly labelled practice set.
3. Learner studies one reviewed learning resource or works through a small reviewed question set.
4. Learner submits an answer and receives a sourced explanation.
5. The system records the attempt and progress against the signed-in learner account.
6. Learner can return on another supported device and see the same progress.
7. Learner can report incorrect, unclear or outdated content.

Do not claim cross-device continuity until account identity, server persistence, authorization and sync have passed tests.

## Phase 1 implementation order

### 1. Identity design and threat model
- Decide supported login methods and account recovery.
- Define session cookie flags, expiry, rotation, CSRF strategy, rate limits and brute-force protections.
- Define account enumeration protections and verified-contact flow.
- Define data access rules: a learner can only read or change their own records.
- Define account deletion/export and support-assisted recovery.

### 2. Data-provider decision
- Compare supported PostgreSQL providers and their free/paid limits at current usage.
- Confirm backups, point-in-time recovery, region, data processing terms, credentials and connection pooling.
- Create development/staging environment separately from production.
- Do not use production learner or licence data in tests.

### 3. Minimal schema and migrations
- Start with identity, consent state, curriculum metadata, learning resources, attempts and progress only.
- Use migrations checked into Git.
- Add unique constraints, foreign keys, indexes and explicit retention fields.
- Use least-privilege server credentials; never expose database admin credentials to the browser.

### 4. API and authorization
- Server-side session verification on every protected request.
- Validate all inputs with schemas.
- Scope every query by authenticated account ID.
- Add request size limits, rate limiting and safe error responses.
- Never accept a client-supplied account ID as proof of ownership.

### 5. Dual-run compatibility
- Existing license flow remains functional and independent.
- Existing local settings/history/resume continue working.
- Introduce student account sign-in as an additive path behind a feature flag.
- Do not automatically merge old local data into a new account until the learner confirms and the migration is tested.

### 6. Verification
- Unit tests for identity, consent state, data validation and progress calculations.
- Integration tests for session expiry, account isolation, account recovery, deletion and migration rollback.
- Regression tests for licence activation, offline mode, transfer, owner access and Android app launch.
- Test two learner accounts to prove one cannot access the other's records.
- Test failed network requests, duplicate submissions, retries and concurrent progress updates.

## Phase 1 exit criteria

- [ ] Production health endpoint returns HTTP 200 after owner-controlled password remediation.
- [ ] Provider selection is documented with cost, backup, security and data-location considerations.
- [ ] Development/staging secrets and database are separate from production.
- [ ] Threat model and privacy/child-data review are approved.
- [ ] Identity and learning-record migrations are reversible and tested on synthetic data.
- [ ] Account isolation tests pass.
- [ ] Existing licence and Android regression tests pass.
- [ ] A learner can sign in, complete one reviewed learning activity, and retrieve the same progress from a second device.
- [ ] No production rollout occurs until preview acceptance and rollback steps are documented.

## Current decision

**Supabase is approved and the isolated development project has been created. Singapore (`ap-southeast-1`) remains a development-only region choice**, as documented in `docs/PHASE-1-REGION-AND-CROSS-BORDER-DATA-TRANSFER-REVIEW.md`.

## Implementation status — 28 December 2026

- Supabase project: `exammate-dev` (`vigisrarfmawwreewthe`), Singapore, `ACTIVE_HEALTHY`.
- The project is separate from the two pre-existing inactive Supabase projects; neither was modified.
- Applied migrations are checked into `supabase/migrations/` and match the remote migration history:
  - `20261227222012_initial_identity_foundation.sql`
  - `20261227222042_identity_foundation_hardening.sql`
  - `20261227222148_restrict_client_write_columns.sql`
- Created `public.student_profiles` (one row per Auth user; own-row RLS; display name and locale only).
- Created append-only `public.consent_events` (own-row read/insert; no client update/delete; not a substitute for guardian consent or age verification).
- Created `private.audit_events` (RLS enabled, service-role-only policy, no browser-role schema access).
- RLS is enabled on all three tables. The anonymous role cannot read profiles; authenticated users have only the profile and consent privileges defined by the migration.
- The profile `updated_at` field is maintained by a database trigger. Client writes are column-restricted: account holders cannot set timestamps or change ownership; consent capture timestamps/channel are database-controlled.
- Generated public-schema TypeScript types are checked into `supabase/types/database.types.ts`; they are compile-time aids only, and actual database grants/RLS remain authoritative.
- A transaction-only two-user RLS test was executed against the real development database and saved as `supabase/tests/rls_identity_smoke_test.sql` for repeatable manual verification. Both synthetic users saw only their own profile; User A's cross-account update affected zero rows; ownership/timestamp write privileges were denied; consent timestamp/channel client writes were denied. The transaction rolled back, leaving no test accounts or records.
- No Auth users, learner records, content, or real personal data have been inserted.
- Supabase checks report no remaining RLS-policy or permission findings. The remaining linter notices are unused indexes on currently empty tables; these are expected before the pilot generates query traffic and should be reassessed with real query plans.
- No app dependencies, application source, production Vercel settings, Redis licensing code, local history, or Android files have been changed.

### Authentication integration design

`docs/PHASE-1-AUTHENTICATION-INTEGRATION-DESIGN.md` records the web/native architecture and release gates. The app's current Next.js 15 + Capacitor static-export split requires separate web cookie sessions and native PKCE with Keystore/Keychain-backed storage. No auth SDK dependency or sign-in UI has been added yet; this avoids introducing an unverified dependency/lockfile change or breaking the current APK.

### Remaining Phase 1 gates

- Implement and test server-side Supabase Auth session handling in the Next.js app and a separate native-safe authentication/token-storage approach for Capacitor before enabling sign-in.
- Configure restricted Auth sign-up and redirect URLs in Supabase; do not enable public registration yet.
- Add integration tests that prove two authenticated users cannot read or change each other's data, including attempted ownership reassignment.
- Add server-side audit writing, account recovery, export/deletion, and consent withdrawal workflows.
- Complete the Kenya cross-border transfer/DPA review, DPIA where required, and child-data/guardian-consent controls before real learner data or minors.
- Connect only a protected Preview environment after application integration and secret handling are reviewed; production remains untouched.

The database foundation is implemented, but Phase 1 is not yet fully release-ready and does not authorise live learner onboarding.. This is not a measured Nairobi latency claim or a production-region approval. The owner may create the isolated development project, but must not enter real learner data or connect production. Account recovery, threat model, ODPC cross-border transfer mechanism, DPIA where required, child-consent process and safe migration path remain implementation/release gates. The successful CI run proves the existing branch builds and tests; it does not prove these future features are implemented or pilot-ready.
