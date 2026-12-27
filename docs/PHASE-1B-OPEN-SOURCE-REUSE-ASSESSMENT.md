# Phase 1B — Open-source Reuse and Integration Assessment

Date: 2026-12-28
Repository: bygriffins/ExamMate
Working branch: phase-0/pilot-readiness-audit
Status: Reuse strategy recommendation; no third-party code imported.

## Executive decision

Yes. ExamMate should reuse mature, well-scoped open-source components instead of rebuilding every subsystem. The safe strategy is selective adoption, not replacing ExamMate with another full LMS.

Recommended candidates:
1. QTI 3 (QFlowLearn/qti3) — MIT: evaluate as the assessment-item rendering, validation and scoring engine.
2. Euron Open LMS — MIT: use as an architectural and implementation reference; selectively evaluate reusable modules, but do not transplant its full LMS.
3. Supabase Auth + Postgres: use as the managed identity/data platform if the provider recommendation in Phase 1A is approved.
4. Drizzle ORM — Apache-2.0: optional typed SQL/migration layer if it materially improves the existing app; not mandatory if Supabase SQL migrations are sufficient.

## Candidate assessment

### 1. QTI 3 — strongest focused code-reuse candidate

Repository: https://github.com/QFlowLearn/qti3
Documentation/demo: https://qflowlearn.github.io/qti3/
License declared in package metadata: MIT.
Recent repository activity checked: commit dated 2026-12-25; package version 0.15.0 in repository metadata at review time.

What it provides:
- TypeScript QTI 3 assessment item model and tools.
- Web Component player and optional React/Preact adapters.
- Rendering, response processing/scoring, validation and serialization.
- Migration tooling for older QTI item formats.
- Core and CLI described as having zero third-party runtime dependencies.

Why it fits:
- It could save us from implementing and maintaining every question renderer and scoring rule ourselves.
- It creates a standards-based path for importing/exporting question content in future.
- It is a focused engine rather than an entire competing application.

Important limitations:
- It is not a full exam platform, question bank, student account system, assessment scheduler, analytics product or curriculum CMS.
- ExamMate still owns attempts, server-side timing/policy, persistence, learner progress, access control and user experience.
- Candidate-safe delivery must not expose answer keys or scoring logic that should remain server-side.
- Must verify current support for the exact QTI item types and accessibility needs we intend to use.

Decision: Run a technical spike before adoption. Build a small isolated test page with representative ExamMate questions; compare output, keyboard accessibility, mobile performance, offline behaviour and server-side scoring against our current stack.

### 2. Euron Open LMS — useful reference, not a drop-in replacement

Repository: https://github.com/euron-sde-team/euron-open-lms
License file declares MIT.
README describes a full self-hosted LMS with course catalog, classroom, quizzes, reviewed assignments, certificates, admin control plane and billing. Its stated stack includes Express, PostgreSQL, Next.js, Redis and Terraform/AWS. README advertises unit, integration and browser end-to-end test suites. Repository's latest commit observed during this review was dated 2026-10-26; no GitHub releases were listed in the queried releases endpoint.

Useful areas to inspect:
- Course/resource and lesson modelling.
- Server-side quiz attempt policies and grading workflow.
- Audit events and admin workflows.
- Offline/mobile session design.
- API contracts, testing approach and deployment boundaries.

Why not import the whole platform:
- It is a separate application with its own architecture, API, deployment and data model.
- ExamMate is already a Next.js App Router application with a working licensed study reader and Android packaging.
- A wholesale transplant would increase migration and regression risk, introduce unnecessary billing/institution features and make the product harder to maintain.
- A README's test counts are not independent proof of security or production fitness.

Decision: Use as a design/reference implementation. If a specific module is considered for reuse, review its exact source, dependencies, threat model, tests and license notices before extracting it.

### 3. Open Exam Web — do not adopt as a foundation

Repository: https://github.com/MrSaikatS/open-exam-web
License file declares MIT. README describes a Next.js exam application using Next.js 16, React 19, Better Auth and SQLite/libSQL. The most recent commit returned by the queried endpoint was dated 2026-07-13.

It may offer useful examples for exam authoring and role separation, but:
- It is exam-centric, not the broader learn-practise-progress ecosystem.
- Its stack versions differ substantially from ExamMate's current Next.js 14 / React 18 baseline.
- It uses a separate database and auth design.
- Its smaller project surface does not establish production security or reliability.

Decision: Reference only, not a dependency or codebase transplant.

### 4. H5P — content format and interactive learning candidate, with licensing review

H5P describes its technology as MIT-licensed, and many individual content-type repositories publish MIT licenses. However, H5P's own licensing page notes that some library components have GPL-licensed third-party code. Content hosted on h5p.org is generally CC BY 4.0 unless otherwise stated.

References:
- https://h5p.org/licensing
- https://h5p.org/MIT-licensed
- https://github.com/h5p/h5p-components

Decision: Do not embed an arbitrary H5P runtime or content package yet. Evaluate the exact runtime, libraries and individual content licenses. Treat content licensing separately from software licensing.

## Recommended ExamMate architecture with reuse

- Existing ExamMate application remains the product shell, navigation, licensed offline reader and Android app.
- Supabase Auth/Postgres (subject to Phase 1A approval) provides identity and canonical learning records.
- QTI 3 is an isolated assessment-item engine behind an ExamMate adapter.
- ExamMate-owned services handle assessment attempts, server-authoritative scoring, progress, curriculum mapping, AI tutor policies and analytics.
- Redis remains for existing licence/device operations, rate limiting and ephemeral cache.
- Euron is a source of reviewed patterns, not a runtime dependency.

The adapter boundary is important: ExamMate should store a stable internal question/assessment representation and translate to/from QTI. This avoids locking the product to one renderer or format.

## Security and license gates for every dependency

Before importing or copying any third-party code:
1. Confirm the exact repository, package and version.
2. Read the actual LICENSE file and any license exceptions; package metadata alone is not enough.
3. Inspect transitive dependencies and run a software composition analysis/license scan.
4. Review security advisories, open critical issues, maintenance activity and release history.
5. Pin exact versions and commit the lockfile.
6. Review code paths that process untrusted content, HTML, XML, files, URLs or imported assessment packages.
7. Run dependency and static analysis scans; add regression tests around the integration.
8. Preserve copyright/license notices and document modifications.
9. Never assume MIT means secure, maintained, accessible, or free of third-party licensing obligations.
10. Keep all new functionality behind a feature flag until web, Android, offline and authorization tests pass.

## Proposed implementation order

1. Approve the provider and budget/region gate from Phase 1A.
2. Build a QTI 3 proof-of-concept on a separate route using synthetic sample questions.
3. Compare QTI output against ExamMate's current question/answer behaviour.
4. Review Euron's selected source areas only where the QTI spike and Phase 1 schema reveal a genuine gap.
5. Produce a dependency/license/security inventory.
6. Only then propose a small integration PR with tests; no wholesale rewrite.

## Explicit non-goals

- No new third-party dependency installed.
- No code copied from another LMS.
- No full LMS replacement.
- No change to current production deployment.
- No change to existing licence activation, offline state or Android workflow.
- No real learner data used in proof-of-concept tests.
