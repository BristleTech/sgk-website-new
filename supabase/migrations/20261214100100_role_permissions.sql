-- =============================================================================
-- LOGIN AND ROLES, part 2: the permission table
--
-- A copy of src/modules/auth/permissions.ts, so database policies can check
-- permissions too. The rows are written by a generated migration
-- (*_role_permissions_seed.sql, from `npm run db:permissions`); never edit
-- them by hand. Everyone signed in may read the table; nobody may change it.
-- =============================================================================

-- Ordered: view < status < edit, so "level >= 'status'" works.
create type public.perm_level as enum ('view', 'status', 'edit');

create table public.role_permissions (
  role    public.app_role not null,
  module  text not null check (module ~ '^[a-zA-Z]+$'),
  level   public.perm_level not null,
  primary key (role, module)
);
comment on table public.role_permissions is 'Generated from src/modules/auth/permissions.ts. Do not edit by hand.';

alter table public.role_permissions enable row level security;
revoke all on public.role_permissions from anon, authenticated;
grant select on public.role_permissions to authenticated;
create policy "role_permissions: readable when signed in"
  on public.role_permissions for select to authenticated
  using (true);

-- Does the caller's role have at least `min_level` on `module`?
-- Use it in policies of later tables, e.g.
--   using (public.authorize('crm', 'view'))
create function public.authorize(module text, min_level public.perm_level default 'view')
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.role_permissions rp
    where rp.role = public.my_role()
      and rp.module = authorize.module
      and rp.level >= authorize.min_level
  );
$$;
revoke execute on function public.authorize(text, public.perm_level) from public, anon;
grant execute on function public.authorize(text, public.perm_level) to authenticated;
