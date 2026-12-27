# ExamMate Phase 1 — Authentication Integration Design

**Status:** Design approved for implementation planning; student sign-in is not enabled.
**Project:** `exammate-dev` — synthetic-data development only.
**Updated:** 28 December 2026.

## 1. Existing application constraints

The current ExamMate app is a licensed study reader. `src/components/App.tsx` gates access through `LicenseService.checkLocalBinding()`; `Activation.tsx` handles student licence activation and a hidden owner mode. `Shell.tsx` stores study settings, history, draft text and resume position locally.

The native build is not a normal server-rendered Next.js app. `scripts/export.mjs` creates a static Next.js export, hides `app/api`, `app/admin`, and `app/download`, then syncs the output into Capacitor. The native bundle talks to the hosted API using `NEXT_PUBLIC_API_URL`. Any server-only auth route or middleware must be excluded from the static export path or the Android build can break.

## 2. Two separate checks

- **Identity:** Supabase Auth identifies the person and provides a user ID/session.
- **Entitlement:** Existing ExamMate licence service determines whether the current device may use licensed study functionality.

A successful login must never silently grant a licence. A valid licence must never be treated as proof of a student identity. Owner access remains separate and must not be inferred from user-editable Auth metadata.

## 3. Web authentication target

For the hosted Next.js web application:

- Use the official `@supabase/ssr` package with `@supabase/supabase-js`, pinned in `package.json` and `package-lock.json`.
- Use the publishable key only; no service-role or secret key in browser code, `NEXT_PUBLIC_*`, source control, or build output.
- Use server-side cookie-backed sessions, secure cookie attributes, and current Next.js-compatible session-refresh middleware/proxy.
- Validate identity on the server with Supabase's supported verified-claims/user methods. Never trust a user-supplied ID, decoded-but-unverified JWT, or client-side route guard as authorization.
- Protect every server action and route handler independently. Database RLS remains the final data boundary.
- Restrict redirect destinations to the ExamMate site and explicitly registered callback URLs.
- Require verified email before a web account can access learner data.
- Do not expose public registration until age/guardian safeguards and privacy gates are complete.

The current app uses Next.js 15 and the native export script. The exact SSR refresh entry point and Next.js file convention must be verified against the installed Next.js 15 version before implementation; do not blindly copy a newer Next.js `proxy.ts` example into this repo.

## 4. Native Android authentication target

Do not reuse browser cookies or localStorage as the native credential vault.

Native sign-in must use the system browser / PKCE callback flow and a Capacitor-compatible deep link. Access and refresh tokens must be stored using Android Keystore-backed secure storage (and iOS Keychain if iOS remains supported), not plain Preferences/localStorage. The secure-storage plugin and Capacitor 8 compatibility must be reviewed and pinned before implementation.

Native auth is a separate delivery gate. Until secure storage and deep-link callback flows are implemented and tested, the existing APK remains licence-only and unchanged.

## 5. Data model and permissions

- `auth.users.id` is the immutable identity source.
- `public.student_profiles.user_id` is a one-to-one FK to Auth users.
- `public.consent_events` is an append-only event history. It is not guardian consent, age verification, or proof that legal requirements have been met.
- `private.audit_events` is backend-only and must not be queried directly from client apps.
- Authorization must never depend on `raw_user_meta_data` / `user_metadata`; these are user-editable.
- Any future role/entitlement claims must be assigned only by trusted server-side processes and must not replace row-level ownership checks.

## 6. Current synthetic-data verification

A transaction-only SQL test created two temporary synthetic Auth users and profiles, switched to the `authenticated` role with each user's JWT subject, and rolled the transaction back. Verified:

- User A can see their own profile and cannot see User B's profile.
- User B can see their own profile and cannot see User A's profile.
- User A's attempted update against User B's profile affects zero rows.
- Authenticated users cannot update `user_id` or set profile timestamps.
- Authenticated users cannot set consent capture timestamps or capture channels.
- No test users or test profiles remain in the database because the tests ended with `ROLLBACK`.

This is a database policy test, not a complete Auth/session penetration test.

## 7. Required implementation sequence

1. Add pinned Supabase SDK packages and lockfile; run typecheck, regression tests, web build and static Android export.
2. Implement web server/browser Supabase clients and web-only session refresh. Exclude web-only server files from the Capacitor static export.
3. Add verified email confirmation, sign-in, sign-out and password recovery. Keep public registration disabled until approvals.
4. Add server-side profile bootstrap and safe audit events. Never trust client-provided owner IDs.
5. Add automated two-user RLS tests to CI using disposable synthetic users.
6. Implement native browser PKCE + deep link + Keystore/Keychain storage separately; test offline transitions, refresh, logout and reinstall.
7. Add account export/deletion and consent withdrawal before live onboarding.
8. Complete Kenya cross-border transfer review, DPIA where required, child-data safeguards and guardian-consent controls before real learner records or minors.

## 8. Release gates

- No Supabase service-role/secret key in the client or repository.
- No auth registration enabled for public users yet.
- No production Vercel variables or production Supabase connection.
- Existing licence activation, device binding, offline validation, local study history and Android APK remain regression-tested.
- Two-account tests prove cross-account access is denied.
- Web and native sessions have separate, reviewed storage strategies.
- No silent migration of local history/settings/resume to cloud accounts.

## 9. Official references

- Supabase Next.js user-management tutorial: https://supabase.com/docs/guides/getting-started/tutorials/with-nextjs
- Supabase server-side auth: https://supabase.com/docs/guides/auth/server-side
- Supabase session security: https://supabase.com/docs/guides/auth/sessions
- Supabase API key guidance: https://supabase.com/docs/guides/getting-started/api-keys
- Supabase security product guide: https://supabase.com/docs/guides/security/product-security
- Capacitor documentation: https://capacitorjs.com/docs
