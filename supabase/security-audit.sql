-- Faira production security audit
-- Safe/read-only: this script does not modify schema, data, grants, keys, or policies.
-- Run in Supabase SQL Editor before public launch.

-- 1. RLS status for public tables.
select
  schemaname,
  tablename,
  rowsecurity as rls_enabled,
  forcerowsecurity as rls_forced
from pg_tables
where schemaname = 'public'
  and tablename in ('profiles', 'groups', 'members', 'expenses', 'expense_participants')
order by tablename;

-- 2. Policies currently attached to Faira tables.
select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual as using_expression,
  with_check as with_check_expression
from pg_policies
where schemaname = 'public'
  and tablename in ('profiles', 'groups', 'members', 'expenses', 'expense_participants')
order by tablename, policyname;

-- 3. Broad table privileges granted to anon/authenticated.
select
  table_schema,
  table_name,
  grantee,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('profiles', 'groups', 'members', 'expenses', 'expense_participants')
  and grantee in ('anon', 'authenticated')
order by table_name, grantee, privilege_type;

-- 4. Publicly executable Faira RPC functions.
select
  n.nspname as schema,
  p.proname as function_name,
  pg_get_function_arguments(p.oid) as arguments,
  pg_get_userbyid(p.proowner) as owner,
  p.prosecdef as security_definer,
  array_agg(r.rolname order by r.rolname) filter (where r.rolname is not null) as executable_by
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
left join aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) acl on true
left join pg_roles r on r.oid = acl.grantee
where n.nspname = 'public'
  and p.proname in ('create_group_with_members', 'create_expense_with_participants')
group by n.nspname, p.proname, p.oid, p.proowner, p.prosecdef
order by p.proname;

-- 5. Red-flag summary: MVP policies with unconditional true expressions.
select
  tablename,
  policyname,
  cmd,
  roles,
  qual,
  with_check,
  case
    when qual = 'true' or with_check = 'true' then 'REVIEW: broad MVP policy'
    else 'OK/needs manual review'
  end as audit_note
from pg_policies
where schemaname = 'public'
  and tablename in ('profiles', 'groups', 'members', 'expenses', 'expense_participants')
order by tablename, policyname;
