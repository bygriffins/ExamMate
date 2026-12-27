# ExamMate Phase 1 — Region and Cross-Border Data Transfer Review

**Status:** Engineering recommendation recorded; legal approval for real learner data is still required.  
**Date:** 28 December 2026  
**Repository branch:** `phase-0/pilot-readiness-audit`

## Decision summary

1. **Development project region: Singapore (`ap-southeast-1`) is the working default.** This is an operational choice for a synthetic-data development environment, not a claim that Singapore has been empirically measured as the fastest region from Nairobi.
2. **Production region is not approved by this document.** Reassess it before production using actual application telemetry, expected user distribution, vendor terms and legal review.
3. **No real learner personal data may be entered into the development project.** Use synthetic names, synthetic identifiers, synthetic curriculum and synthetic attempts only. Do not use real student email addresses, phone numbers, licence records, photos, essays or support conversations.
4. **No real learner account sign-up or production connection is authorised yet.** Supabase Auth and PostgreSQL may be developed and tested using synthetic/local accounts only until the cross-border transfer and privacy gates below are closed.
5. **Do not change the existing licence subsystem, local reader history, Android device binding or production environment as part of this work.**

## Region facts and limits

Supabase currently lists Mumbai (`ap-south-1`) and Singapore (`ap-southeast-1`) as specific Asia-Pacific regions. A project's primary PostgreSQL database, Auth service, Storage objects and backups are hosted in its selected region. Region selection cannot be changed in place; moving later requires a project migration.

Singapore is selected as the initial development default because it is a major regional connectivity hub and is operationally reasonable for an East African product. Public region listings do not establish Nairobi-to-Supabase latency, and no controlled network measurements have been collected in this project. Therefore:
- do not publish a latency claim;
- do not treat this as a production-region decision;
- measure actual application response times from Kenya during the pilot;
- revisit the production region before any real learner data is onboarded.

## Supabase data-flow review

Supabase's published Data Residency and Transfers FAQ (version dated 6 October 2026) states:
- primary database, Auth and Storage objects, plus backups, are in the selected AWS region;
- some customer account/configuration/billing information is processed by central systems outside that region;
- support personnel are globally distributed and may access project data for support or security incidents, with access logged;
- usage telemetry, logs and service metadata may be processed outside the region, including EU-based log infrastructure;
- Storage content may be cached or served through a global CDN;
- Supabase, Inc. in the United States may provide technical support and operational services, while Supabase Pte. Ltd. in Singapore is the primary processor under the described agreements.

Consequently, selecting Singapore is a data-location control for core project data, not a guarantee that every category of processing remains in Singapore. Before production use, the owner must review the current Supabase Data Processing Addendum, privacy terms, subprocessor list, support-access terms and transfer documentation. Save dated copies or links in the compliance record and reassess material changes.

## Kenya regulatory implications

The ODPC's 2026 Guidance Notes for Cross-border Data Transfers state that processing personal data in cloud environments with servers outside Kenya constitutes a cross-border data transfer. The guidance identifies appropriate safeguards, an adequacy decision, necessity and consent as possible transfer bases. Where relying on appropriate safeguards, it calls for a binding legal instrument containing appropriate safeguards; the ODPC provides controller-to-processor standard clauses. The guidance also addresses transfer documentation, cloud-provider due diligence, ongoing monitoring and DPIAs for high-risk processing.

This is an engineering compliance summary, not a legal opinion. Before transferring real learner personal data:
1. Identify the ExamMate legal entity and its controller/processor role for each processing activity.
2. Confirm whether GeeGee Co. is registered with ODPC where required and whether any additional registration category applies.
3. Determine and document the lawful transfer mechanism for Supabase and each relevant subprocessor/destination.
4. Review Supabase's DPA and subprocessor list; determine whether the ODPC controller-to-processor standard clauses or another legally sufficient instrument must be incorporated.
5. Complete a DPIA where required, including the risks of learner profiling, AI-assisted learning, minors, cloud processing and international transfers.
6. Document the data categories, purposes, destinations, onward transfers, retention, safeguards, rights handling, breach response and deletion arrangements.
7. Publish a clear privacy notice and implement the relevant consent/guardian process before collecting personal data.

Do not assume that selecting Singapore, accepting a vendor DPA, or obtaining a generic consent checkbox alone establishes compliance.

## Minors and education data

The initial live pilot should be limited to invited adult testers until the child-data review is approved. Before learners under 18 are onboarded, implement and verify:
- age-appropriate notices and a proportionate age/eligibility process;
- verifiable parental/guardian consent where required;
- best-interests assessment and minimisation;
- guardian access/rights processes that do not expose unrelated learner records;
- stricter retention, deletion, support and safeguarding procedures;
- restrictions on AI prompts, uploaded images and free-text data;
- clear explanation of any AI processing and relevant subprocessors.

Do not collect real children's names, dates of birth, school identifiers, contact details, uploaded work or learning histories in any test environment.

## Development project configuration

The isolated Supabase development project has now been created. Its current configuration is:
- Project: `exammate-dev` (`vigisrarfmawwreewthe`), Singapore (`ap-southeast-1`), Free organization tier, PostgreSQL 17, status `ACTIVE_HEALTHY`;
- use Singapore (`ap-southeast-1`) for development only;
- use the Free plan only for synthetic-data development and accept its pause/no-automatic-backup limitations;
- disable public sign-ups until invitation, eligibility and privacy controls are implemented;
- configure only local development and exact preview URLs in Auth redirects;
- do not connect the production Vercel project or add production credentials;
- enable MFA on the Supabase owner account;
- keep secret/service-role credentials server-side and out of Git, browser bundles, Android assets and chat;
- use migrations checked into Git, not undocumented dashboard-only schema changes;
- enable RLS on every table exposed through the Data API and test cross-account isolation;
- do not store student content in Storage until bucket policies, upload validation, retention and deletion are implemented.

## Architecture constraints

- Keep the existing Next.js application as a modular monolith.
- Use Supabase Auth for student identity and PostgreSQL for learning records.
- Keep Upstash Redis for the existing licence/device/rate-limit subsystem; no migration is justified.
- Keep Gemini calls server-side behind existing API routes or a server-only provider interface.
- Never use a licence key as a student identity.
- Never put a Supabase secret/service-role key in a `NEXT_PUBLIC_*` variable.
- Verify the authenticated user server-side on every protected operation; middleware alone is not authorization.
- Enforce database least privilege and RLS; test learner A cannot read or alter learner B's data.
- Preserve existing local settings, history, resume state, licence activation and offline behaviour.
- Do not automatically migrate local history or resume content into a cloud account. Require an explicit learner choice and a tested rollback-safe migration.

## Release gates

### Gate A — synthetic development environment
- [ ] Owner creates a separate Supabase development project in Singapore.
- [ ] No real learner personal data is used.
- [ ] Auth sign-ups are disabled or restricted to synthetic test accounts.
- [ ] Development credentials are stored in the owner's local environment and Vercel Preview only if strictly required; never shared in chat.
- [ ] MFA, redirect allowlists and project access controls are configured.

### Gate B — security and data foundation
- [ ] Threat model and data inventory reviewed.
- [ ] DPA/subprocessor and cross-border transfer mechanism reviewed and documented.
- [ ] DPIA completed where legally required.
- [ ] Child-data and guardian-consent process approved before any minor is enrolled.
- [ ] Migrations, RLS policies and negative cross-account tests pass.
- [ ] Account recovery, export, deletion, consent withdrawal and retention workflows are tested.

### Gate C — learner workflow
- [ ] Adult synthetic tester can authenticate.
- [ ] Tester can open a reviewed resource, complete an assessment and receive an explanation.
- [ ] Attempt and progress persist server-side and survive a second session/device.
- [ ] Duplicate submissions, retries, offline transitions and sync conflicts are handled.
- [ ] Existing licence activation, Android app launch and offline reader regression tests pass.

### Gate D — production approval
- [ ] Production region chosen after telemetry and legal review.
- [ ] Separate production Supabase project and plan/backup decision approved.
- [ ] Production secrets configured by owner through secure settings.
- [ ] Data protection notice, DPA, transfer documentation and required ODPC steps complete.
- [ ] Staging acceptance, backup/restore drill, rollback and incident response verified.
- [ ] Explicit owner approval to enable real learner sign-up.

## Official references reviewed

- Supabase, Available Regions: https://supabase.com/docs/guides/platform/regions
- Supabase, Data Residency and Transfers FAQ (6 October 2026): https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq
- Supabase, Shared Responsibility Model: https://supabase.com/docs/guides/deployment/shared-responsibility-model
- Supabase, Securing your data: https://supabase.com/docs/guides/database/secure-data
- ODPC, Guidance Notes for Cross-border Data Transfers (2026): https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf
- Kenya Data Protection Act and General Regulations: https://www.odpc.go.ke/

## Current project status — 28 December 2026

The isolated `exammate-dev` project is live and has the initial identity foundation migrations applied. The project contains only empty tables and no Auth users or learner data. Database schema and RLS verification are recorded in the Phase 1 implementation status. The project's publishable key is available from Supabase, but credentials have not been added to the repository or Vercel.

This review does not authorise real learner-data processing, public sign-up, or production integration. Until the regulatory gates are complete, all cloud test data must be synthetic. The Free plan has no automatic database backups and may pause after inactivity; it is suitable only for this temporary development foundation, not a production data-retention commitment.
