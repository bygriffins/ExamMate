-- Restrict client writes to profile and consent fields that the account holder owns.
-- Timestamps and channel metadata remain database/server controlled.

revoke insert, update on table public.student_profiles from authenticated;
grant insert (user_id, display_name, preferred_locale)
  on table public.student_profiles to authenticated;
grant update (display_name, preferred_locale)
  on table public.student_profiles to authenticated;

revoke insert on table public.consent_events from authenticated;
grant insert (user_id, purpose, policy_version, decision)
  on table public.consent_events to authenticated;
