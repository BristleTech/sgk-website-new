-- =============================================================================
-- LOGIN AND ROLES, part 1: profiles and user_roles
--
-- profiles    one row per signed-up person: name, mobile, consent.
-- user_roles  one row per person: their role. Nobody can change it directly;
--             only an admin can, through public.set_user_role() (part 3).
--
-- Both rows are created by a trigger when Supabase Auth creates a user, and
-- every new user always gets the role 'user' (customer). The role is never
-- read from sign-up data, so nobody can sign themselves up as staff.
-- =============================================================================

create type public.app_role as enum ('admin', 'sales', 'viewer', 'user');

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text not null default '' check (char_length(full_name) <= 120),
  -- 10-digit Indian mobile, digits only. One account per number.
  mobile      text unique check (mobile ~ '^[6-9][0-9]{9}$'),
  consent_at  timestamptz,
  created_at  timestamptz not null default now()
);
comment on table public.profiles is 'One row per user. Created by the on_auth_user_created trigger.';

create table public.user_roles (
  user_id     uuid primary key references public.profiles (id) on delete cascade,
  role        public.app_role not null default 'user',
  updated_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles (id) on delete set null
);
comment on table public.user_roles is 'Each user''s role. Change only with public.set_user_role() (admin only).';
create index user_roles_role_idx on public.user_roles (role);

-- -----------------------------------------------------------------------------
-- Helpers used by policies and by the app. SECURITY DEFINER so they can read
-- user_roles without tripping its own policies; they only ever look at the
-- caller's own row.
-- -----------------------------------------------------------------------------

-- The caller's role, or null when signed out.
create function public.my_role()
returns public.app_role
language sql stable security definer
set search_path = ''
as $$
  select role from public.user_roles where user_id = (select auth.uid());
$$;

create function public.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select coalesce(public.my_role() = 'admin', false);
$$;

-- "+91 98450 12345" -> "9845012345"; anything that isn't a valid mobile -> null.
create function public.clean_mobile(raw text)
returns text
language sql immutable
set search_path = ''
as $$
  select case when d ~ '^[6-9][0-9]{9}$' then d end
  from (select regexp_replace(regexp_replace(coalesce(raw, ''), '\D', '', 'g'), '^91(?=[0-9]{10}$)', '') as d) s;
$$;

-- -----------------------------------------------------------------------------
-- New user -> profile + role 'user'.
-- Sign-up sends full_name, mobile and consent as user metadata; only those three
-- keys are read, and they are cleaned and length-limited here.
-- -----------------------------------------------------------------------------
create function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, mobile, consent_at)
  values (
    new.id,
    coalesce(new.email, ''),
    left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 120),
    public.clean_mobile(new.raw_user_meta_data ->> 'mobile'),
    case when (new.raw_user_meta_data ->> 'consent') = 'true' then now() end
  );
  insert into public.user_roles (user_id, role) values (new.id, 'user');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep the profile email in step if a user's email changes in Auth.
create function public.handle_user_email_change()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;

-- Start from nothing, then grant only what is needed.
revoke all on public.profiles from anon, authenticated;
revoke all on public.user_roles from anon, authenticated;

-- profiles: you read your own row; an admin reads all rows.
grant select on public.profiles to authenticated;
create policy "profiles: read own, admin reads all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

-- profiles: you may change your own name, and nothing else (column grant).
-- Email comes from Auth, mobile and consent from sign-up.
grant update (full_name) on public.profiles to authenticated;
create policy "profiles: update own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- user_roles: read-only. You read your own role; an admin reads everyone's.
-- No insert/update/delete grant or policy exists, so nobody can edit it directly.
grant select on public.user_roles to authenticated;
create policy "user_roles: read own, admin reads all"
  on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- Functions: callable by signed-in users only (the trigger functions by nobody).
revoke execute on function public.my_role(), public.is_admin(), public.handle_new_user(), public.handle_user_email_change() from public, anon;
revoke execute on function public.handle_new_user(), public.handle_user_email_change() from authenticated;
grant execute on function public.my_role(), public.is_admin() to authenticated;
