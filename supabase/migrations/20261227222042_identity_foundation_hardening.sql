-- ExamMate Phase 1 hardening: profile timestamps and backend-only audit policy.

create function private.touch_student_profile_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function private.touch_student_profile_updated_at() from public, anon, authenticated;

create trigger student_profiles_touch_updated_at
before update on public.student_profiles
for each row execute function private.touch_student_profile_updated_at();

create policy "audit_events_service_role_only"
  on private.audit_events
  for all to service_role
  using (true)
  with check (true);

create index audit_events_actor_user_id_idx
  on private.audit_events (actor_user_id);
