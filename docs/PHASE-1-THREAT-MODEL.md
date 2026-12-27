# ExamMate Phase 1 — Identity and Learning Data Threat Model

**Status:** Design baseline for review; controls must be implemented and tested before live learner accounts.  
**Date:** 28 December 2026  
**Scope:** ExamMate Study 1.0, additive Supabase Auth/PostgreSQL integration.

## 1. Security objectives

- A learner can access only their own account, attempts, responses, progress and private settings.
- Published learning content is readable according to its publication state; only authorised content editors can create or publish it.
- A compromised browser cannot obtain Supabase secret/service-role credentials, Gemini credentials, Redis credentials, admin credentials or licence-signing secrets.
- Existing licence activation, device binding, owner access and offline grace behaviour remain independent and functional.
- No cloud account feature silently uploads the learner's existing local reading history, imported text, photos or resume content.
- A user can recover, export and delete their account through documented and tested processes.
- Real learner data is not collected until transfer, privacy, consent and security gates are approved.

## 2. Assets and security classification

| Asset | Sensitivity | Required protection |
|---|---|---|
| Supabase secret/service-role key, DB password | Critical secret | Server-only, encrypted environment storage, rotation, never logged |
| Gemini and Upstash credentials, admin password, token-signing secret | Critical secret | Existing server-only controls; never sent to browser or native bundle |
| Auth access/refresh tokens and session cookies | High | Secure storage, short-lived access, refresh rotation, revocation |
| Student account identifiers and contact details | Personal data | Purpose limitation, minimisation, access control, retention/deletion |
| Attempts, answers, progress and learning analytics | Personal learning data | Per-account isolation, minimisation, auditability, export/deletion |
| Learner-uploaded images/text | Potentially sensitive personal data | Explicit purpose, size/type validation, restricted access, short retention |
| Curriculum and reviewed learning resources | Public/internal content | Versioning, provenance, review and publication controls |
| Licence/device binding records | Existing protected operational data | Keep in current Redis/licence service; do not merge with student identity |

## 3. Trust boundaries

1. **Web browser / installed Android app:** untrusted client. All inputs, identifiers, local state and client claims can be modified.
2. **Next.js server routes:** trusted application boundary only after authentication and authorization checks. Server code must validate every input.
3. **Supabase Auth:** identity and session issuer. A valid session proves account identity, not permission to access arbitrary records.
4. **Supabase PostgreSQL/Data API:** enforce grants and Row Level Security (RLS). Never rely on UI hiding or middleware alone.
5. **Upstash Redis licence subsystem:** existing, separate trust domain for licence tokens, device claims and rate limits.
6. **Gemini provider:** external AI processor. Send only the minimum task context required; do not send account identifiers or unrelated learner history.
7. **Vercel hosting and logs:** deployment/runtime boundary. Environment values and request logs must be restricted and scrubbed.
8. **Supabase support, telemetry, subprocessors and CDN:** additional processor/transfer boundary documented in the region and transfer review.

## 4. Threat scenarios and mandatory controls

### T1 — Broken object-level authorization / IDOR
**Threat:** A learner changes a record ID in a URL or request body and reads or edits another learner's progress.

**Controls:**
- Derive account identity from the verified server-side Supabase session, never from a client-supplied `user_id`.
- Every learner-owned query is scoped to the verified account.
- Enable RLS on every exposed learner-owned table.
- Use policies based on `auth.uid()` and immutable ownership fields.
- Prevent clients from changing ownership fields.
- Add negative integration tests: account A cannot select, update, delete or infer account B's rows.

### T2 — Exposed elevated Supabase credentials
**Threat:** A secret/service-role key is committed, included in a browser bundle or embedded in the Android app, bypassing RLS.

**Controls:**
- Browser may use only the publishable key with RLS and least-privilege grants.
- Secret/service-role credentials are server-only and must never use a `NEXT_PUBLIC_` prefix.
- Do not place secrets in Capacitor configuration, static export files, GitHub artifacts or source maps.
- Add secret scanning and a build-time check that rejects forbidden public environment names.
- Rotate immediately if a secret is exposed; investigate logs and access history.

### T3 — Session theft, fixation or CSRF
**Threat:** An attacker steals or abuses a session to act as a learner.

**Controls:**
- Use supported `@supabase/ssr` cookie-based session handling for the Next.js web app.
- Set production cookies Secure, HttpOnly and an appropriate SameSite policy; use HTTPS only.
- Refresh sessions using the supported SSR pattern; validate claims server-side on protected routes.
- Apply CSRF protection to state-changing routes where cookie authentication is used; validate Origin/Host and use appropriate CSRF tokens where needed.
- Rate-limit sign-in, verification, recovery and sensitive account actions.
- Revoke sessions on sign-out, password reset and account compromise.
- Never treat middleware as the only authorization layer.

### T4 — Account enumeration and brute-force login
**Threat:** Attackers discover registered learner emails or guess passwords/recovery codes.

**Controls:**
- Use generic authentication/recovery responses that do not reveal account existence.
- Configure verified-contact requirements and safe redirect allowlists.
- Rate-limit by account and network signal; add progressive delays and abuse monitoring.
- Do not enable public registration until age/eligibility and privacy controls are ready.
- Configure email delivery and recovery templates before enabling real sign-in.

### T5 — Malicious or inaccurate learning content
**Threat:** Unreviewed content or poisoned AI-generated answers teach incorrect material or contain malicious instructions.

**Controls:**
- Separate content authoring from publication.
- Store source/provenance, curriculum version, reviewer, review status and publication timestamp.
- AI output is a draft/explanation aid, not automatically authoritative curriculum.
- Require review for published assessment answers and explanations.
- Treat imported text and uploaded content as untrusted input; never execute it.
- Provide a report-content path and an editorial correction workflow.

### T6 — Prompt injection and unintended disclosure to AI
**Threat:** Learner-provided content contains instructions that try to override the system or exfiltrate data; the model is given unrelated personal data.

**Controls:**
- Keep system instructions and provider credentials server-side.
- Clearly delimit learner-provided content as untrusted data.
- Do not let model output directly invoke privileged operations.
- Do not send learner email, account ID, licence token, admin data or unrelated history to Gemini.
- Apply input/output size limits, timeouts, abuse limits and safe error handling.
- Avoid retaining raw prompts unless necessary and disclosed; define retention before live use.

### T7 — Unsafe uploads and stored content exposure
**Threat:** Oversized, malformed or malicious files cause resource exhaustion or expose another learner's files.

**Controls:**
- No new cloud upload feature until a bucket-level access and retention design exists.
- Validate MIME type and file signature, enforce byte/page limits, randomise object names and reject executable formats.
- Use private buckets and short-lived signed URLs only after ownership checks.
- Do not use public buckets for learner work.
- Apply malware/content scanning where the risk and available tooling justify it.
- Delete source uploads according to a documented retention schedule.

### T8 — Duplicate, replayed or concurrent assessment submissions
**Threat:** Network retries create duplicate attempts or race conditions corrupt progress.

**Controls:**
- Generate server-validated attempt IDs and idempotency keys.
- Use database constraints and transactions for attempt/response writes.
- Store immutable submitted snapshots and timestamps.
- Define deterministic conflict resolution for progress updates.
- Test retries, double taps, reconnects and simultaneous sessions.

### T9 — Offline data exposure and unsafe migration
**Threat:** Shared-device users can view locally stored data; existing reading history is uploaded without informed choice.

**Controls:**
- Keep existing local reader storage and licence flow unchanged during initial identity rollout.
- Do not auto-upload local history, imported text, photos or resume state.
- Make any future import opt-in, previewable, cancellable and retry-safe.
- Minimise sensitive local data and provide clear sign-out behaviour.
- For native authentication, use a supported system-browser/deep-link PKCE flow and an appropriately secure token-storage adapter; do not store refresh tokens as ordinary plaintext localStorage or unprotected preferences.
- Test device sharing, logout, token revocation, reinstall and offline expiry.

### T10 — Account recovery abuse
**Threat:** An attacker takes over an account through weak recovery or support impersonation.

**Controls:**
- Require verified contact channels and expiring, single-use recovery tokens.
- Do not allow support staff to view or request passwords, OTPs, refresh tokens or licence secrets.
- Apply a cooling-off/notification process for high-risk changes.
- Log security-relevant events without logging secrets or private learner content.
- Define a documented support-assisted recovery procedure with identity verification.

### T11 — Data retention, export and deletion failures
**Threat:** Data is retained indefinitely, deletion leaves orphaned content, or exports expose other users' data.

**Controls:**
- Define retention periods per record category before real collection.
- Implement export and deletion through authenticated, account-scoped server operations.
- Include related attempts, responses, progress, private files and derived records in deletion mapping.
- Define lawful backup expiry and deletion behaviour with the provider.
- Test that deletion is complete and does not affect another account.

### T12 — Denial of service and cost abuse
**Threat:** Public APIs or AI features are abused to exhaust quotas or incur unexpected charges.

**Controls:**
- Rate-limit by authenticated account and abuse signal.
- Enforce request, upload, token and execution-time budgets.
- Add idempotency and concurrency limits for expensive tasks.
- Set provider spend alerts/limits where available.
- Fail safely when Redis, Supabase or Gemini is unavailable; do not weaken authorization to restore availability.

## 5. Initial data-access model

- **Anonymous:** may read only explicitly published public curriculum and learning resources, if that feature is enabled.
- **Authenticated learner:** may read and update only their own profile fields, attempts, responses and progress. Learners cannot set their own roles, entitlements, review status or publication status.
- **Content editor:** may draft and review content only through a separate, restricted administrative identity/role. No client-side self-assignment.
- **Service role:** backend-only exceptional operations. Prefer user-scoped clients and RLS for ordinary operations; any elevated operation must have a narrow server-side authorization check and audit event.
- **Owner/admin:** retain existing licence dashboard and owner access as a separate system until an explicit migration plan is approved.

## 6. Logging and monitoring

Log security-relevant events such as sign-in failures, recovery initiation/completion, session revocation, role/entitlement changes, content publication, export/deletion requests and repeated authorization failures.

Never log:
- passwords, OTPs, access/refresh tokens, licence keys or device-binding tokens;
- Supabase secret/service-role keys, Gemini keys, Redis tokens or admin secrets;
- raw uploaded learner work or full prompts by default;
- full request bodies for authentication or learner-content routes.

Define log access, retention, alert thresholds and incident-response ownership before the live pilot.

## 7. Incident response

- Maintain a contact and escalation path for the hosting, database and AI providers.
- Revoke compromised sessions and rotate exposed secrets immediately.
- Preserve minimal, access-controlled evidence.
- Assess the categories and number of affected data subjects, likely harm, processor involvement and applicable notification deadlines.
- Notify the relevant regulator and affected people where required by law.
- Document root cause, remediation, recovery and lessons learned.
- Test the runbook with a tabletop exercise before production.

## 8. Verification matrix

| Test | Expected result |
|---|---|
| No session requests learner endpoint | 401/redirect; no data returned |
| Learner A requests learner B record | Denied or not found; no metadata leakage |
| Learner A updates ownership field | Rejected |
| Browser bundle scanned for secret key | No secret/service-role key present |
| Expired/revoked session used | Request rejected |
| CSRF/foreign Origin state-changing request | Rejected |
| Duplicate assessment submission | One logical submission |
| Gemini timeout/provider failure | Safe retry/error; no partial privileged write |
| Sign-out on shared device | Session removed and private data inaccessible |
| Account export | Contains only the requesting learner's exportable records |
| Account deletion | All in-scope records removed per retention policy |
| Existing licence/offline tests | No regression |
| Android native build and launch | Existing app remains functional |

## 9. Approval gates

This threat model is not proof of security. Before real learner data:
- [ ] Security design reviewed and controls implemented.
- [ ] RLS policy tests and negative authorization tests pass.
- [ ] Authentication, recovery and CSRF tests pass.
- [ ] Secret scanning and dependency checks are active.
- [ ] DPIA and cross-border transfer review are complete where required.
- [ ] Child-data safeguards are approved before any minor is onboarded.
- [ ] Backup/restore, export, deletion and incident response are tested.
- [ ] Owner signs off on production rollout.

## References

- Supabase Shared Responsibility Model: https://supabase.com/docs/guides/deployment/shared-responsibility-model
- Supabase Securing your data: https://supabase.com/docs/guides/database/secure-data
- Supabase API keys: https://supabase.com/docs/guides/getting-started/api-keys
- Supabase Data Residency and Transfers FAQ: https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq
- ODPC Guidance Notes for Cross-border Data Transfers (2026): https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf

