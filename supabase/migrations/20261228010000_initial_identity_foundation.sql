-- ExamMate Phase 1: minimal identity and consent foundation.
-- Synthetic-data development only. No learner accounts are provisioned by this migration.

create table public.student_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  preferred_locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint student_profiles_display_name_length
    check (display_name is null or char_length(display_name) between 1 and 80),
  constraint student_profiles_locale_format
    check (preferred_locale ~ '^[a-z]{2}(-[A-Z]{2})?$')
);

comment on table public.student_profiles is
  'Minimal learner profile keyed to Supabase Auth. Do not store roles, licence secrets, guardian details, or sensitive learner content here.';

alter table public.student_profiles enable row level security;
revoke all on table public.student_profiles from anon, authenticated;
grant select, insert, update on table public.student_profiles to authenticated;

create policy "student_profiles_select_own"
  on public.student_profiles
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "student_profiles_insert_own"
  on public.student_profiles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "student_profiles_update_own"
  on public.student_profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table public.consent_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  purpose text not null,
  policy_version text not null,
  decision text not null,
  captured_at timestamptz not null default now(),
  capture_channel text not null default 'web',
  constraint consent_events_purpose_length
    check (char_length(purpose) between 2 and 80),
  constraint consent_events_policy_version_length
    check (char_length(policy_version) between 1 and 40),
  constraint consent_events_decision
    check (decision in ('granted', 'withdrawn')),
  constraint consent_events_capture_channel
    check (capture_channel in ('web', 'android', 'ios', 'support'))
);

comment on table public.consent_events is
  'Append-only record of an authenticated account holder action. This is not guardian consent, age verification, or proof of legal compliance.';

alter table public.consent_events enable row level security;
revoke all on table public.consent_events from anon, authenticated;
grant select, insert on table public.consent_events to authenticated;

create policy "consent_events_select_own"
  on public.consent_events
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "consent_events_insert_own"
  on public.consent_events
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- Audit events are private backend records. No browser role receives schema or table access.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table private.audit_events (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  request_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint audit_events_action_length check (char_length(action) between 2 and 100),
  constraint audit_events_entity_type_length check (char_length(entity_type) between 2 and 80),
  constraint audit_events_metadata_object check (jsonb_typeof(metadata) = 'object')
);

comment on table private.audit_events is
  'Backend-only security audit trail. Never write passwords, tokens, licence keys, provider secrets, or raw learner content.';

alter table private.audit_events enable row level security;
revoke all on table private.audit_events from public, anon, authenticated;
grant select, insert on table private.audit_events to service_role;
grant usage, select on sequence private.audit_events_id_seq to service_role;

create index consent_events_user_captured_idx
  on public.consent_events (user_id, captured_at desc);

create index audit_events_created_at_idx
  on private.audit_events (created_at desc);

-- Confirm all newly created tables are protected by RLS.
