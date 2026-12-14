-- =============================================================================
-- LOGIN AND ROLES, part 3: changing roles (admin only) and the sign-up check
--
-- set_user_role()   the ONLY way to change a role. Checks the caller is an
--                   admin, never removes the last admin, and records every
--                   change in role_changes.
-- mobile_available() lets the sign-up form say "this number is linked to
--                   another account" before a code is sent. It returns only
--                   true/false, never whose number it is.
-- =============================================================================

create table public.role_changes (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  old_role    public.app_role not null,
  new_role    public.app_role not null,
  changed_by  uuid references public.profiles (id) on delete set null,
  changed_at  timestamptz not null default now()
);
comment on table public.role_changes is 'Audit trail of role changes. Written only by public.set_user_role().';
create index role_changes_changed_at_idx on public.role_changes (changed_at desc);

alter table public.role_changes enable row level security;
revoke all on public.role_changes from anon, authenticated;
grant select on public.role_changes to authenticated;
create policy "role_changes: admin reads"
  on public.role_changes for select to authenticated
  using ((select public.is_admin()));

create function public.set_user_role(target uuid, new_role public.app_role)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  current_role_value public.app_role;
begin
  if caller is null or not public.is_admin() then
    raise exception 'Only an admin can change roles.' using errcode = '42501';
  end if;

  -- Lock the admin rows too, so two admins demoting each other at once
  -- can't leave the site with no admin.
  perform 1 from public.user_roles where role = 'admin' for update;

  select role into current_role_value from public.user_roles where user_id = target for update;
  if not found then
    raise exception 'No such user.' using errcode = 'P0002';
  end if;
  if current_role_value = new_role then
    return;
  end if;
  if current_role_value = 'admin'
     and (select count(*) from public.user_roles where role = 'admin') <= 1 then
    raise exception 'Keep at least one admin. Make someone else admin first.' using errcode = 'P0001';
  end if;

  update public.user_roles
     set role = new_role, updated_at = now(), updated_by = caller
   where user_id = target;

  insert into public.role_changes (user_id, old_role, new_role, changed_by)
  values (target, current_role_value, new_role, caller);
end;
$$;
revoke execute on function public.set_user_role(uuid, public.app_role) from public, anon;
grant execute on function public.set_user_role(uuid, public.app_role) to authenticated;

create function public.mobile_available(mobile text)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select public.clean_mobile(mobile_available.mobile) is not null
     and not exists (
       select 1 from public.profiles p where p.mobile = public.clean_mobile(mobile_available.mobile)
     );
$$;
revoke execute on function public.mobile_available(text) from public;
grant execute on function public.mobile_available(text) to anon, authenticated;
