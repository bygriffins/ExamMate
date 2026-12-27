-- ExamMate identity RLS smoke test.
-- Run only against the isolated development project, never production.
-- Uses synthetic Auth users and rolls the entire test back.
begin;

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  is_sso_user, is_anonymous
) values
(
  '11111111-1111-4111-8111-111111111111',
  'authenticated', 'authenticated', 'rls-a@example.invalid', '',
  now(), '{}', '{}', now(), now(), false, false
),
(
  '22222222-2222-4222-8222-222222222222',
  'authenticated', 'authenticated', 'rls-b@example.invalid', '',
  now(), '{}', '{}', now(), now(), false, false
);

insert into public.student_profiles (user_id, display_name) values
  ('11111111-1111-4111-8111-111111111111', 'Synthetic A'),
  ('22222222-2222-4222-8222-222222222222', 'Synthetic B');

set local role authenticated;

-- User A: prove ownership isolation and attempt a cross-account update.
select set_config(
  'request.jwt.claim.sub',
  '11111111-1111-4111-8111-111111111111',
  true
);

with changed as (
  update public.student_profiles
  set display_name = 'HACKED'
  where user_id = '22222222-2222-4222-8222-222222222222'
  returning 1
)
select json_build_object(
  'own_profile_visible',
    (select count(*) = 1 from public.student_profiles
     where user_id = '11111111-1111-4111-8111-111111111111'),
  'other_profile_hidden',
    (select count(*) = 0 from public.student_profiles
     where user_id = '22222222-2222-4222-8222-222222222222'),
  'cross_account_update_affected_zero_rows',
    (select count(*) = 0 from changed),
  'cannot_update_profile_owner',
    not has_column_privilege('authenticated', 'public.student_profiles', 'user_id', 'update'),
  'cannot_set_profile_updated_at',
    not has_column_privilege('authenticated', 'public.student_profiles', 'updated_at', 'update'),
  'cannot_set_consent_captured_at',
    not has_column_privilege('authenticated', 'public.consent_events', 'captured_at', 'insert'),
  'cannot_set_consent_capture_channel',
    not has_column_privilege('authenticated', 'public.consent_events', 'capture_channel', 'insert')
) as user_a_checks;

-- User B: prove the reverse isolation.
select set_config(
  'request.jwt.claim.sub',
  '22222222-2222-4222-8222-222222222222',
  true
);

select json_build_object(
  'own_profile_visible',
    (select count(*) = 1 from public.student_profiles
     where user_id = '22222222-2222-4222-8222-222222222222'),
  'other_profile_hidden',
    (select count(*) = 0 from public.student_profiles
     where user_id = '11111111-1111-4111-8111-111111111111')
) as user_b_checks;

rollback;
