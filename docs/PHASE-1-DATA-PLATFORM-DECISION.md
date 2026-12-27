# Phase 1 — Data Platform Decision Record

Date: 2026-12-28
Repository: `bygriffins/ExamMate`
Working branch: `phase-0/pilot-readiness-audit`
Status: **Provider approved by owner — development project and region not yet provisioned**

## Decision in brief

Use **Supabase Postgres + Supabase Auth** as ExamMate's approved learning-data platform. The owner has selected Supabase. The development project, region, data-processing review, and pilot age/consent policy remain separate gates.

Do not connect it to production yet. Do not create tables containing real learner data. First create a separate development project, verify the region and security configuration, and prove the integration with synthetic test accounts only.

Keep the application as a Next.js modular monolith. Keep Upstash Redis for the existing licence/device-claim operations and short-lived rate limits. Do not move licence records as part of this work.

## Why Supabase is the leading candidate

ExamMate needs both relational learning records and a safe account/session system. Supabase combines managed PostgreSQL, Auth, Row Level Security (RLS), dashboard tooling and documented Next.js server-side session support. This reduces the number of separately operated services for a small team.

The current Supabase Next.js guidance uses `@supabase/ssr` for cookie-based sessions, with separate browser and server clients. It specifically documents the middleware refresh path required for Next.js 15 and earlier. ExamMate currently uses Next.js 15, so the implementation must use `middleware.ts`, not Next.js 16's `proxy.ts` convention.

Sources:
- https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs
- https://supabase.com/docs/guides/auth/server-side
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/getting-started/api-keys

## Provider comparison

| Consideration | Supabase | Neon |
|---|---|---|
| Relational database | Managed PostgreSQL | Managed PostgreSQL |
| Authentication | Integrated Auth, including email and supported OAuth; reduces separate vendor setup | Managed Better Auth is available on current plans, or bring a separate auth system |
| Row-level isolation | PostgreSQL RLS is a core documented capability; policies must be written and tested correctly | PostgreSQL supports RLS, but the application owns more of the auth-to-database integration |
| Next.js integration | Official `@supabase/ssr` guide for cookie-based sessions | Standard PostgreSQL/driver integration; auth is a separate design concern |
| Free development tier | 500 MB database, 50,000 MAU listed; free projects pause after one week of inactivity; no automatic backups | 1 GB storage, 100 CU-hours/project/month, 5 GB egress; scales to zero after five minutes; 6-hour instant restore history and one manual snapshot |
| Production recovery | Pro currently lists daily backups retained for 7 days; PITR is an extra-cost add-on | Paid plans offer configurable restore history; compute and storage are usage billed |
| Main trade-off | More integrated and faster to build, but production backup and no-pause requirements mean a paid plan; careful RLS and secret-key handling are mandatory | Flexible, usage-based Postgres and branching, but more identity/session wiring for this application |

Pricing and limits are volatile; verify the provider dashboard and current terms immediately before creating a project or enabling billing.

Sources:
- https://supabase.com/pricing
- https://supabase.com/kb/faqs/platform/free-plan-backups
- https://neon.com/docs/introduction/plans
- https://neon.com/pricing

## Region and Kenya data considerations

Supabase's current published region list includes Mumbai (`ap-south-1`), Singapore (`ap-southeast-1`) and Frankfurt (`eu-central-1`), but does not list an African region. Mumbai and Singapore are the first candidates to benchmark for Kenya-facing latency; geography alone does not establish network performance. Its documentation says the selected region determines where the primary database, Auth service and Storage origin are hosted, while limited processing and global CDN caching may occur outside that region. A project's region cannot be changed in place; moving later requires migration to another project.

Do not choose a region based only on a map. Before creating the project:
1. Compare measured request latency from Kenya to Mumbai and Singapore using a non-sensitive test. Include Frankfurt only if there is a specific operational or legal reason to consider Europe.
2. Review the current Data Processing Addendum, subprocessors, support access, backups and any cross-border transfer mechanism.
3. Review Kenya Data Protection Act obligations and ODPC guidance for the actual data and user ages.
4. Record the chosen region and the reason in this decision record before real learner data is introduced.

Mumbai and Singapore are candidates, not approved choices. Select only after a repeatable latency test from Kenya and a data-processing review. Region choice is effectively a migration decision because it cannot simply be edited later.

Sources:
- https://supabase.com/docs/guides/platform/regions
- https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq
- https://www.odpc.go.ke/wp-content/uploads/2025/11/ODPC-%E2%80%93-Guidance-Note-for-Processing-Childrens-Data.pdf
- https://odpc.go.ke/wp-content/uploads/2024/02/TheDataProtectionAct__No24of2019.pdf

## Cost and operational recommendation

- **Development:** Supabase Free is suitable for synthetic-data development and integration tests only. It may pause after one week of inactivity and has no automatic backups.
- **Invited pilot with real learner records:** do not rely on the Free tier as the only recovery control. Budget for Supabase Pro (currently listed from USD 25/month for the first project) or choose another provider with equivalent tested backups and recovery. Confirm taxes, FX, add-ons and current billing before subscribing.
- Keep database storage small by storing curriculum content and question text deliberately; avoid uploading large files until object-storage requirements are designed.
- Do not enable paid PITR or add-ons without a cost/retention decision.
- Keep Redis for the current licence subsystem; no migration is justified.

## Security baseline before any learner data

1. Use Supabase Auth for identity; never treat an ExamMate licence key as proof of identity.
2. Use the publishable key only where appropriate. Secret/service-role keys stay server-side and must never be prefixed with `NEXT_PUBLIC_` or shipped to a browser or Android bundle.
3. Enable RLS on every table exposed through the Data API. Start with deny-by-default policies. Test that learner A cannot read or write learner B's rows.
4. Use server-side session verification for protected operations. For Next.js 15, follow the current `@supabase/ssr` middleware refresh pattern and validate claims on protected requests.
5. Do not rely on middleware alone as authorization. Every protected API route must verify the current user and scope every database operation to that verified identity.
6. Add schema migrations to Git; do not make undocumented dashboard-only schema changes.
7. Use synthetic accounts and content in development. Separate development and production projects and credentials.
8. Define export, deletion, retention, consent withdrawal, account recovery, abuse reporting and support procedures before the real learner pilot.
9. No minors' personal learning records until the age/guardian-consent and child-best-interests review is approved.
10. Never log passwords, tokens, licence keys, raw private learner content or secret environment values.

## Proposed implementation sequence after approval

### Gate A — create isolated development environment
- Owner creates a new Supabase project in the approved region.
- Use a separate project from any existing production system.
- Keep it on Free while using synthetic data only.
- Configure Auth URL allowlists for local development and the exact Vercel preview origin.
- Disable public signups until invitation and eligibility controls are implemented.
- Do not add production secrets or production learner/licence data.

### Gate B — integrate authentication only
- Add pinned, compatible `@supabase/supabase-js` and `@supabase/ssr` packages.
- Add server/browser client helpers and Next.js 15 middleware.
- Implement invite-only sign-in and verified email flow; no student profile or learning tables yet.
- Protect a test-only account page and add sign-out/session-expiry handling.
- Add automated tests for unauthenticated access, session refresh, logout and account isolation.
- Keep licence activation and Android offline mode unchanged.

### Gate C — minimal learning records
Only after identity tests pass, add migrations for a minimal learner profile, reviewed learning resource, attempt, response and progress record. Add RLS tests and API tests before UI integration.

### Gate D — controlled pilot
Use invited adult testers first. If the pilot includes children, pause until the required legal, consent, privacy and safeguarding controls are in place. Start with a single reviewed subject/topic and a small question set. Monitor manually and provide a content-reporting route.

## Explicit non-decisions

This record does not approve:
- Creating or connecting a Supabase project.
- Selecting Singapore or Frankfurt as the final production region.
- Paying for a provider plan.
- Enrolling children or collecting real student learning data.
- Replacing the current licence system.
- Releasing new account functionality to production.

## Approval required before Gate A

The remaining prerequisites are:
1. Select the development project's region after latency and data-transfer review.
2. Review the current data-processing terms and cross-border transfer implications.
3. Create a separate development project using synthetic data only.

Supabase provider selection is approved; these remaining gates are not.

Until the remaining Gate A prerequisites are satisfied, continue with codebase review and test design only. No Supabase project has been created or connected.
