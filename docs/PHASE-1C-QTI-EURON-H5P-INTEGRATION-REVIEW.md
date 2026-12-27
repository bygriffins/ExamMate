# Phase 1C — QTI 3, Euron Open LMS and H5P Integration Review

**Status:** Read-only technical and licensing review. No third-party dependency installed. No application source, lockfile, database, production setting or production deployment changed.

**Repository:** `bygriffins/ExamMate`  
**Review branch:** `phase-0/pilot-readiness-audit`

## 1. Executive decision

Do not install all three projects or replace ExamMate with another LMS.

| Candidate | Decision | Appropriate role |
|---|---|---|
| QTI 3 | **Proceed to isolated proof of concept** | Assessment-item format, rendering, validation and scoring library |
| Euron Open LMS | **Reference only for now** | Architecture and security patterns; do not transplant the LMS |
| H5P Standalone | **Defer to a separate interactive-content spike** | Optional player for reviewed interactive learning content |

The tools are complementary, not interchangeable. QTI 3 handles assessment items. H5P renders interactive content packages. Euron is a whole learning-management application. ExamMate must continue to own its learner experience, curriculum mapping, identity, attempts, progress, content governance and product policies.

No candidate is approved for production use by this review.

## 2. ExamMate baseline verified on this branch

The actual branch source was inspected rather than relying on older audit notes.

- `package.json` declares Next.js `^15.0.0`, React and React DOM `^19.0.0`, TypeScript `^5`, and Capacitor `^8`. Earlier Phase 0 notes describing Next.js 14 / React 18 are stale for this branch.
- The app entry point `src/components/App.tsx` checks the existing device licence and only mounts the study shell after a valid or permitted offline result.
- `src/components/Activation.tsx` owns student licence activation and a separate owner sign-in mode.
- `src/components/Shell.tsx` composes the existing Read, History and Settings experience, voice assistant, Gemini answer flow and reading player.
- `src/services/answer-service.ts` sends selected question photos to the existing API, includes licence headers and the learner's Gemini key where required, and validates returned answer batches.
- `src/lib/storage.ts` and `src/lib/settings.ts` persist preferences, history and resume state in local storage.
- The current app is a licensed question-photo answering and read-along product. It does not yet contain a full course catalogue, durable learner identity, assessment-attempt service or synced progress model.

### Compatibility constraints

Any integration must preserve:

1. Licence validation, offline grace behavior, device binding and owner access.
2. Existing photo-answer and voice-assistant behavior.
3. Local history, settings and resume behavior.
4. Capacitor Android operation, with iOS compatibility not assumed without testing.
5. The current Next.js / React / TypeScript build and deployment.
6. Existing data: no destructive migrations, silent local-data migration or reset of learner history.

A candidate must not be allowed to become a second identity system or a second source of truth for ExamMate learner records.

## 3. QTI 3 — recommended first integration experiment

### What it is

Repository: https://github.com/QFlowLearn/qti3  
Documentation and demo: https://qflowlearn.github.io/qti3/

The repository is an MIT-licensed TypeScript implementation of QTI 3 assessment items. The inspected package metadata identifies version `0.15.0` and the following separately published packages:

- `@longsightgroup/qti3-core` — parse, validate, process, score and serialize QTI item state.
- `@longsightgroup/qti3-player` — style-neutral Web Component player.
- `@longsightgroup/qti3-player-react` — React adapter.
- `@longsightgroup/qti3-fixtures` — synthetic example items for development and tests.

The React adapter declares peer dependencies `react >=18.2 <20` and `react-dom >=18.2 <20`, which includes ExamMate's declared React 19 range. The core and CLI are described by the project as having zero third-party runtime dependencies. The package metadata and repository `LICENSE.md` declare MIT.

The repository's latest observed commit was 25 December 2026. Its README documents unit/conformance tests, browser tests, accessibility tests, package checks and a release-check workflow. These are useful maintenance signals, not proof that every feature is bug-free or that ExamMate's use case is covered.

### What it can accelerate

- Standardized question-item representation.
- Multiple-choice and other QTI interaction rendering.
- Response validation and QTI scoring/response processing.
- Saving and restoring item response state.
- Import/export interoperability with systems that support QTI.
- Accessibility and keyboard interaction foundations that can be tested rather than invented from scratch.

### What it does not provide

The QTI project explicitly leaves the surrounding assessment application to the host product. ExamMate still needs to implement:

- Learner identity and authorization.
- Assessment creation, publication and curriculum mapping.
- Attempt creation, attempt limits, server-authoritative timing and expiry.
- Candidate-safe question delivery and answer-key protection.
- Server-side scoring and immutable submitted-attempt records.
- Progress calculations, analytics, reporting and teacher workflows.
- Offline attempt policy, synchronization and conflict handling.

**Critical scoring rule:** do not ship answer keys or trusted scoring rules to a learner's browser for a graded attempt. The browser may render a candidate-safe item and collect a response. The server must validate the attempt and calculate the authoritative score using trusted item data. Local demo fixtures that contain answer keys are not production content.

### Integration cautions

- Do not install a package named `qti3` based on the repository's private workspace root. Use the published scoped packages only after confirming the exact npm release, tarball contents, exports and dependency graph.
- Pin the exact reviewed versions; do not use floating `latest` versions.
- The package repository is MIT-licensed, but preserve its copyright and licence notices in any distributed copy.
- QTI XML and package assets are untrusted input. Validate schema and size limits; reject malformed packages; prevent path traversal, external entity resolution, remote-resource abuse and unsafe HTML/script execution.
- Do not assume the library's browser score is authoritative.
- Do not assume browser accessibility tests prove screen-reader compatibility on every Android device.
- QTI 3 is an interoperability format, not ExamMate's permanent internal database schema. Maintain ExamMate-owned stable IDs and curriculum mapping, with adapters to QTI.

### Decision

**Proceed to a no-production, synthetic-data proof of concept.** First test a small set of representative item types in a dedicated route or isolated component. Compare rendering, keyboard navigation, scoring, response restoration, mobile layout, bundle size and Android WebView behavior against the current app. No live learner data or real answer keys.

## 4. Euron Open LMS — architecture reference, not a transplant

Repository: https://github.com/euron-sde-team/euron-open-lms

The inspected repository declares MIT and describes a self-hosted LMS with course catalog, classroom, quizzes, reviewed assignments, certificates, admin control plane and Stripe/Razorpay billing.

The inspected README and package metadata show a stack including:

- Next.js 15 and React 19.
- Separate Node.js 22 / Express 5 API.
- PostgreSQL 16 with Kysely.
- Redis 7 and BullMQ.
- Terraform and AWS infrastructure.
- TypeScript, Vitest and Playwright.

This is close to ExamMate's current Next.js / React major versions, but it is not a drop-in package. It is a multi-application monorepo with its own API, database, session model, infrastructure, operational assumptions and product scope.

### Useful patterns to study

- Server-side assessment attempt snapshots, time limits and attempt caps.
- Authorization checks centralized in services rather than scattered through UI components.
- Session rotation, token revocation and safer browser token storage.
- Audit events and admin permission boundaries.
- Relational learning data and migration discipline.
- Offline-download licence patterns for media.
- Test strategy and security documentation.

The repository's security documentation is unusually explicit about its implemented controls and known gaps. Its data-model documentation also says one deployment is one academy, not a shared multi-tenant deployment. That is a material mismatch with ExamMate's longer-term ambition to serve individual learners first and later support multiple schools, colleges and institutions.

### Why not transplant the LMS

- Replacing the current app would risk breaking its licence/device model, voice experience, photo-answer flow and Capacitor shell.
- Introducing its separate Express API, PostgreSQL, Redis job system and AWS infrastructure would add substantial operational work before ExamMate has validated its first learning workflow.
- Its built-in commerce and billing are unnecessary for the current pilot; ExamMate has explicitly deferred payments.
- Its single-academy-per-deployment data model is not automatically suitable for a future multi-institution ExamMate platform.
- Its own README claims substantial test coverage, but those claims are project-authored and have not been independently reproduced in this review.
- MIT licensing permits reuse subject to its conditions; it does not certify security, maintainability, or compatibility.

### Decision

**Do not add Euron as a runtime dependency and do not copy its full application.** Use it as a design reference. If a specific small, self-contained module becomes attractive later, review that exact source path, its transitive dependencies, licence notices, data model and tests independently before considering reuse.

## 5. H5P — possible future interactive-content layer

Official site: https://h5p.org/  
Standalone player repository: https://github.com/tunapanda/h5p-standalone  
NPM package: https://www.npmjs.com/package/h5p-standalone

H5P is a family of interactive HTML5 content types and a package format. It can support interactive video, presentations, quizzes, flashcards, branching activities and other learning objects.

The standalone player is a separate MIT-licensed project that can render H5P packages without requiring a full H5P server. Its README describes a browser player, an iframe-based display, local content folders, optional state restoration and xAPI-related reporting hooks. The inspected package metadata identifies the npm package as MIT-licensed.

The npm listing observed version `3.8.2`, with a publication roughly nine months before this review. The repository's latest observed commit was 24 March 2026 and concerned dependency updates to address security warnings. The repository CI workflow builds the player and runs Cypress tests. This is a positive signal, but the release cadence is less recent than QTI 3's observed activity.

### What it could accelerate

- Reusable interactive lesson content.
- Drag/drop, matching, flashcards, interactive video and similar activities where a suitable H5P library exists.
- A content format that can be authored separately and rendered in ExamMate.
- Potential offline delivery if the player assets, content and all required libraries are packaged locally and tested.

### What it does not provide

- A full ExamMate content-management system or authoring workflow.
- A complete learner account, course catalogue, assessment policy or analytics backend.
- Guaranteed progress synchronization. ExamMate must explicitly implement and test state/result persistence.
- A guarantee that every H5P content type is included in every exported `.h5p` package.
- A guarantee that every content type works offline or inside Android WebView.

### Licensing must be handled at three levels

1. **Player code:** the inspected `h5p-standalone` repository declares MIT. Preserve its copyright and licence notice.
2. **H5P core and individual content libraries:** H5P's own licensing page says it uses MIT where possible but also identifies GPL-licensed third-party code in the PHP library. This PHP code is not automatically part of the standalone player, but the exact runtime and libraries selected must be checked. Do not make a blanket claim that every H5P-related component is MIT.
3. **Learning content:** H5P says content hosted on h5p.org is CC BY 4.0 unless otherwise stated. That does not grant ExamMate permission to copy all H5P content or third-party media. Check the licence and attribution requirements for each imported content package, library and asset.

### Security and delivery cautions

- Treat every `.h5p` file as an untrusted ZIP archive. Validate archive size, expanded size, file count, path names and compression ratio. Reject path traversal and unexpected file types.
- Render content in a carefully configured iframe boundary. Do not allow arbitrary uploaded JavaScript to execute with the same origin and privileges as ExamMate's account pages.
- Review content libraries and their external scripts, styles, media URLs and dependencies before publishing.
- Do not load production content from an unpinned public CDN. Self-host reviewed player assets and pin versions.
- Define a strict content import, review, versioning and rollback workflow before teachers or learners can upload packages.
- Test keyboard access, screen readers, touch targets, responsive layouts, low-bandwidth behavior and Android WebView.
- Offline support requires a deliberate asset cache and state-sync design; it is not guaranteed by the word “standalone.”

### Decision

**Defer implementation until ExamMate has a defined lesson/content publishing workflow.** Later, test one simple, fully licensed H5P activity using synthetic content in an isolated route. The first test should use a reviewed self-hosted package, with the iframe isolated from account/session pages. Do not add the player or any H5P libraries to the production bundle now.

## 6. Recommended ExamMate architecture

Keep ExamMate as the product and system of record.

```text
ExamMate web / Android shell
        |
        +-- Existing study reader, voice and photo-answer experience
        |
        +-- ExamMate-owned learning services
        |      +-- curriculum and content catalogue
        |      +-- identity and access
        |      +-- assessment attempts and server-side scoring
        |      +-- learner progress and analytics
        |
        +-- Assessment adapter
        |      +-- QTI 3 core/player for standardized question items
        |
        +-- Interactive content adapter (later)
        |      +-- H5P Standalone for reviewed interactive packages
        |
        +-- Existing licence/device services and Redis operations
        |
        +-- Approved canonical learning database (provider decision pending)
```

Euron remains an engineering reference, not a live service dependency.

Keep a stable ExamMate internal content and assessment model. Adapters translate between ExamMate's model and QTI or H5P formats. That keeps the platform independent of a single renderer or package format.

## 7. Safe implementation sequence

### Gate A — QTI 3 proof of concept

1. Verify the exact published npm versions and tarball contents for core, player and React adapter.
2. Review transitive dependency metadata and security advisories.
3. Add a dedicated branch or isolated worktree/route for the spike; do not change the production app shell.
4. Use only synthetic question XML and synthetic answer keys.
5. Test multiple-choice first, then one more complex interaction.
6. Test candidate-safe rendering separately from server scoring.
7. Test keyboard/ARIA behavior, narrow mobile layout, Android WebView, offline loading and bundle impact.
8. Run the existing ExamMate typecheck, regression tests and production build.
9. Keep or discard the spike based on measured results. Do not merge it into the main learner flow automatically.

### Gate B — Euron pattern extraction

1. Select one specific pattern, such as attempt snapshots or audit-event design.
2. Write down the ExamMate requirement it solves.
3. Compare the pattern to the existing architecture and planned data model.
4. Review the exact source file(s), dependencies and licence notices.
5. Reimplement the pattern in ExamMate's architecture where appropriate; do not import the entire Euron service graph.

### Gate C — H5P interactive-content spike

1. Define the first content use case and the author/publisher responsible for reviewing content.
2. Select one content type and verify all library and media licences.
3. Obtain a complete, locally bundled sample package.
4. Inspect ZIP extraction and content validation boundaries.
5. Render in an isolated iframe and verify no access to ExamMate credentials or account storage.
6. Test result/state persistence, mobile, Android WebView and offline behavior.
7. Only then decide whether H5P is suitable for a future content module.

## 8. Required checks before any production adoption

- Exact version pinning and committed lockfile.
- Software bill of materials or equivalent dependency inventory.
- Licence and copyright notice review for direct and transitive dependencies.
- Security advisory review and dependency audit.
- No secrets, learner data or real question banks in public test fixtures.
- Unit, integration, browser and accessibility tests.
- Android WebView and offline regression tests.
- Candidate answer-key protection and server-authoritative scoring.
- Performance and bundle-size measurement on a modest phone/network.
- Rollback plan and feature flag.
- Human review before merging or deploying.

No dependency installation, database migration, learner-data migration, production deployment or production configuration change is authorized by this assessment.

## 9. Source references

### ExamMate source inspected
- `package.json`
- `src/components/App.tsx`
- `src/components/Activation.tsx`
- `src/components/Shell.tsx`
- `src/components/Player.tsx`
- `src/services/answer-service.ts`
- `src/lib/storage.ts`
- `src/lib/settings.ts`

### QTI 3
- https://github.com/QFlowLearn/qti3
- https://github.com/QFlowLearn/qti3/blob/main/LICENSE.md
- https://github.com/QFlowLearn/qti3/blob/main/packages/core/package.json
- https://github.com/QFlowLearn/qti3/blob/main/packages/player/package.json
- https://github.com/QFlowLearn/qti3/blob/main/packages/player-react/package.json
- https://qflowlearn.github.io/qti3/

### Euron Open LMS
- https://github.com/euron-sde-team/euron-open-lms
- https://github.com/euron-sde-team/euron-open-lms/blob/main/LICENSE
- https://github.com/euron-sde-team/euron-open-lms/blob/main/docs/architecture/security.md
- https://github.com/euron-sde-team/euron-open-lms/blob/main/docs/architecture/data-model.md

### H5P
- https://h5p.org/licensing
- https://h5p.org/library-development
- https://h5p.org/documentation/developers/h5p-specification
- https://github.com/tunapanda/h5p-standalone
- https://github.com/tunapanda/h5p-standalone/blob/master/LICENSE
- https://www.npmjs.com/package/h5p-standalone

---

**Review outcome:** QTI 3 is the first candidate worth a contained engineering experiment. Euron informs our architecture; H5P remains a future interactive-content option. ExamMate's existing production behavior remains untouched.
