# Phase 1A — Learning Data Provider Decision

Date: 2026-12-28  
Repository: `bygriffins/ExamMate`  
Working branch: `phase-0/pilot-readiness-audit`  
Status: **Recommendation for owner approval — no provider project created and no credentials added**

## Decision required

ExamMate needs a durable relational store for student profiles, curriculum, learning resources, assessment attempts, responses, progress and audit events. The current Redis store remains dedicated to licence records, device claims, admin state and short-lived counters. It is not the canonical learning record.

## Recommendation

Adopt **Supabase Postgres + Supabase Auth** as the first learning-data platform, subject to the owner approving the provider and budget.

Why this is the best fit for the current ExamMate codebase:

1. Postgres gives the product relational integrity for students, curriculum, questions, attempts, responses and progress.
2. Supabase Auth and Postgres share a platform, reducing the number of services and integration surfaces to operate.
3. Row Level Security (RLS) can enforce student-owned data boundaries in the database, rather than relying only on UI checks.
4. The official Next.js App Router integration supports cookie-based server-side sessions through `@supabase/ssr`.
5. It avoids adding a separate auth vendor and a separate database vendor at this stage.

This is a modular-monolith decision. It does not introduce microservices, replace Redis licensing, or require the existing licensed app to be rewritten.

## Provider comparison (checked 2026-12-28)

| Provider | Relevant strengths | Constraints / risks | Assessment |
|---|---|---|---|
| Supabase | Managed Postgres, integrated Auth, RLS, Next.js SSR guidance; Free includes 500 MB DB and 50,000 MAU | Free projects pause after one week of inactivity and have no automatic backups; Pro starts at $25/month and includes daily backups retained 7 days | **Recommended** for integrated auth + relational data |
| Neon | Managed Postgres; Free includes 1 GB per project, 100 CU-hours/month, scale-to-zero, 6-hour instant restore history and one manual snapshot; no inactivity pause | Separate auth integration/operational choices unless using Managed Better Auth; more pieces to secure and maintain | Strong database-only alternative |
| Firebase Firestore | Familiar ecosystem; free quota includes 1 GiB storage, 50,000 reads/day, 20,000 writes/day and 10 GiB monthly transfer; Johannesburg region is listed | Document model and operation-based pricing need careful modelling for relational learning records and reporting; backup/PITR features require billing | Not preferred for the canonical learning record |

Official references:
- Supabase pricing: https://supabase.com/pricing
- Supabase free-plan backups: https://supabase.com/kb/faqs/platform/free-plan-backups
- Supabase regions: https://supabase.com/docs/guides/platform/regions
- Supabase Next.js SSR auth: https://supabase.com/docs/guides/auth/server-side
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- Neon plans: https://neon.com/docs/introduction/plans
- Neon regions: https://neon.com/docs/introduction/regions
- Firestore pricing: https://cloud.google.com/firestore/pricing

## Region

For a Kenya-first audience, evaluate **Singapore (AWS ap-southeast-1)** as the initial Supabase region. Supabase lists Singapore and Mumbai, but no Kenya or Johannesburg region. Singapore is a candidate, not a proven latency winner: before creating the permanent project, compare measured round-trip latency from the Vercel deployment region and representative Kenyan networks.

**Region is effectively an irreversible setup choice**: Supabase states that an existing project's region cannot be changed; moving requires a new project and migration. Do not create the permanent project until region choice and data-transfer implications have been reviewed.

## Cost and environment policy

- Use a separate development/staging project for schema and integration tests.
- A free Supabase project is acceptable for synthetic data and engineering tests only. It can pause after inactivity and has no automatic backups.
- Do not store real learner personal data in a free project without an approved, tested backup and restore procedure and a documented risk acceptance.
- For a real learner pilot, budget for Supabase Pro (currently from $25/month) or select an alternative with equivalent operational safeguards. Pro includes daily database backups retained for 7 days.
- Keep production and preview credentials separate. Never copy production secrets into preview.
- Keep service-role credentials server-only. Never put them in `NEXT_PUBLIC_*` variables or client bundles.
- Redis remains separate for current licence operations; no migration or deletion of existing licence records is proposed.

## Authentication and authorization baseline

- Use Supabase Auth for student identity; use `@supabase/ssr` for Next.js App Router cookie sessions.
- A verified authenticated user ID is the owner key for private learning records. A licence key is not identity proof.
- Enable RLS on every exposed table. Default-deny access; write explicit policies and test cross-account isolation.
- Server routes must verify the session and authorize every requested resource. UI visibility is not authorization.
- Do not allow a browser to use a service-role key.
- Add email verification and account recovery before the invited pilot. Avoid collecting phone numbers or dates of birth unless a documented need exists.
- Keep student profile fields minimal. Age band/grade should only be collected where necessary for curriculum matching and only after the child-data and consent review.
- For children, no new personal learning records should be collected until guardian consent, child best-interest review, privacy notice, retention/deletion, access controls and applicable ODPC requirements are implemented and reviewed.

## Implementation sequence after approval

1. Owner approves Supabase and the budget/region approach.
2. Create separate development project in the selected region, with synthetic data only.
3. Configure environment variables in Vercel Preview only; do not change Production variables.
4. Add Supabase SSR clients and auth routes behind a feature flag or unlinked route; do not alter the existing licence gate.
5. Add the minimum schema using versioned SQL migrations, with RLS enabled in the same migration.
6. Add tests for unauthenticated access, student A vs student B isolation, invalid IDs, expired sessions, account recovery and migration failure.
7. Implement a one-way, user-confirmed local-history import only after data mapping and rollback are tested.
8. Verify Android and web compatibility; preserve offline use and current licence binding.
9. Complete privacy/child-data and backup/restore release gates before inviting real learners.

## Explicit non-goals

- No provider account/project created by this decision memo.
- No schema or migration applied.
- No student sign-up or sign-in UI added.
- No production environment variables changed.
- No current licence records or local study history migrated.
- No payments, institutions, community, certificates or marketplace features added.

## Approval gate

Proceed to create the development project only after the owner confirms:
- Supabase is approved as the provider;
- the Singapore region candidate is accepted for latency testing and data-location review; and
- a $25/month production budget is acceptable when the real learner pilot is ready, or the owner wants a separate lower-cost production option evaluated.
