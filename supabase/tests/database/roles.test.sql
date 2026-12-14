-- =============================================================================
-- Database tests for login and roles. Run with:  npx supabase test db
-- Each block signs in as one role (by setting the JWT claims the API would set)
-- and checks what that role can and cannot read or change.
-- Everything runs inside one transaction that is rolled back at the end.
-- =============================================================================
begin;
create extension if not exists pgtap with schema extensions;
select plan(43);

-- ---------------------------------------------------------------- test users
-- The 'role' key in metadata is an attack: sign-up must ignore it.
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@test.local',
   '{"full_name":"Admin Person","mobile":"+91 90000 00001","consent":"true"}'),
  ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'sales@test.local',
   '{"full_name":"Sales Person","mobile":"9000000002","consent":"true"}'),
  ('00000000-0000-0000-0000-0000000000c3', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'viewer@test.local',
   '{"full_name":"Viewer Person","mobile":"9000000003","consent":"true"}'),
  ('00000000-0000-0000-0000-0000000000d4', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'customer@test.local',
   '{"full_name":"Customer Person","mobile":"9000000004","consent":"true","role":"admin"}');

-- Sign-up trigger
select is((select count(*)::int from public.user_roles where user_id::text like '00000000-0000-0000-0000-0000000000%' and role = 'user'), 4,
  'every new sign-up gets the role user, even when the sign-up data asks for admin');
select is((select mobile from public.profiles where email = 'admin@test.local'), '9000000001', 'mobile is cleaned to 10 digits');
select is((select consent_at is not null from public.profiles where email = 'admin@test.local'), true, 'consent time is recorded');
select throws_ok(
  $$insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data) values
    ('00000000-0000-0000-0000-0000000000e5', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dup@test.local', '{"mobile":"9000000004"}')$$,
  '23505', null, 'a mobile number already in use cannot be used again');

-- Staff roles are set here as the database owner, the way the first admin is made.
update public.user_roles set role = 'admin'  where user_id = '00000000-0000-0000-0000-0000000000a1';
update public.user_roles set role = 'sales'  where user_id = '00000000-0000-0000-0000-0000000000b2';
update public.user_roles set role = 'viewer' where user_id = '00000000-0000-0000-0000-0000000000c3';

-- Permission table matches the app (spot checks; the full check is the Vitest test).
select is((select count(*)::int from public.role_permissions where role = 'admin'), 16, 'admin has all 16 staff modules');
select is((select level::text from public.role_permissions where role = 'sales' and module = 'plots'), 'status', 'sales: plots = status');

-- ------------------------------------------------------------------- signed out
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select throws_ok('select * from public.profiles', '42501', null, 'signed out: cannot read profiles');
select throws_ok('select * from public.user_roles', '42501', null, 'signed out: cannot read roles');
select throws_ok($$select public.set_user_role('00000000-0000-0000-0000-0000000000d4', 'admin')$$, '42501', null, 'signed out: cannot change roles');
select is(public.mobile_available('9000000004'), false, 'mobile_available: taken number');
select is(public.mobile_available('98765 43210'), true, 'mobile_available: free number');
select is(public.mobile_available('12345'), false, 'mobile_available: invalid number');
reset role;

-- --------------------------------------------------------------------- customer
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000d4","role":"authenticated"}', true);
select is(public.my_role()::text, 'user', 'customer: role is user');
select is((select count(*)::int from public.profiles), 1, 'customer: sees only their own profile');
select is((select count(*)::int from public.user_roles), 1, 'customer: sees only their own role');
select throws_ok($$update public.user_roles set role = 'admin' where user_id = auth.uid()$$, '42501', null, 'customer: cannot edit their role');
select throws_ok($$insert into public.user_roles (user_id, role) values (auth.uid(), 'admin')$$, '42501', null, 'customer: cannot insert a role');
select throws_ok($$delete from public.user_roles where user_id = auth.uid()$$, '42501', null, 'customer: cannot delete their role');
select throws_ok($$select public.set_user_role(auth.uid(), 'admin')$$, '42501', null, 'customer: cannot call set_user_role');
select lives_ok($$update public.profiles set full_name = 'New Name' where id = auth.uid()$$, 'customer: can change their own name');
select throws_ok($$update public.profiles set mobile = '9111111111' where id = auth.uid()$$, '42501', null, 'customer: cannot change mobile directly');
select throws_ok($$update public.profiles set email = 'x@y.z' where id = auth.uid()$$, '42501', null, 'customer: cannot change email directly');
update public.profiles set full_name = 'Hacked' where id = '00000000-0000-0000-0000-0000000000a1'; -- RLS: matches no rows
select is((select count(*)::int from public.role_changes), 0, 'customer: cannot read the role-change log');
select throws_ok($$insert into public.role_permissions values ('user', 'users', 'edit')$$, '42501', null, 'customer: cannot change permissions');
select is(public.authorize('account', 'edit'), true, 'customer: account = edit');
select is(public.authorize('dash'), false, 'customer: no staff dashboard');
reset role;
select is((select full_name from public.profiles where email = 'admin@test.local'), 'Admin Person', 'customer could not rename someone else');

-- ------------------------------------------------------------------------ sales
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}', true);
select is((select count(*)::int from public.profiles), 1, 'sales: sees only their own profile');
select throws_ok($$select public.set_user_role('00000000-0000-0000-0000-0000000000d4', 'viewer')$$, '42501', null, 'sales: cannot change roles');
select ok(public.authorize('plots', 'status') and not public.authorize('plots', 'edit'), 'sales: plots status only');
select ok(public.authorize('crm', 'edit') and not public.authorize('users'), 'sales: crm edit, no users');
reset role;

-- ----------------------------------------------------------------------- viewer
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000c3","role":"authenticated"}', true);
select throws_ok($$select public.set_user_role(auth.uid(), 'admin')$$, '42501', null, 'viewer: cannot make themselves admin');
select ok(public.authorize('crm', 'view') and not public.authorize('crm', 'status'), 'viewer: crm view only');
select ok(not public.authorize('pricing'), 'viewer: no pricing');
reset role;

-- ------------------------------------------------------------------------ admin
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}', true);
select ok((select count(*)::int from public.profiles) >= 4, 'admin: reads all profiles');
select ok((select count(*)::int from public.user_roles) >= 4, 'admin: reads all roles');
select throws_ok($$update public.user_roles set role = 'sales' where user_id = '00000000-0000-0000-0000-0000000000d4'$$, '42501', null, 'admin: still cannot edit the table directly');
select lives_ok($$select public.set_user_role('00000000-0000-0000-0000-0000000000d4', 'sales')$$, 'admin: can change a role with set_user_role');
select is((select role::text from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000d4'), 'sales', 'the role changed');
select is((select count(*)::int from public.role_changes where user_id = '00000000-0000-0000-0000-0000000000d4'), 1, 'the change is logged');
select throws_ok($$select public.set_user_role(auth.uid(), 'user')$$, 'P0001', null, 'admin: cannot remove the last admin');
select lives_ok($$update public.profiles set full_name = 'x' where id = '00000000-0000-0000-0000-0000000000d4'$$, 'admin: an update of someone else''s profile runs but matches no rows');
reset role;
select is((select full_name from public.profiles where email = 'customer@test.local'), 'New Name', 'admin could not rename a customer');

select * from finish();
rollback;
