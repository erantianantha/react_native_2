-- =====================================================================
-- CampusStore — Assignment 8: read-only public catalogue
-- Three separate layers decide what the public API can do:
--   1. Exposure  : is the table reachable through the Data API? (public schema + grants)
--   2. Privileges: which operations may the role run at all? (GRANT SELECT only)
--   3. Policies  : which rows may the role see? (RLS SELECT policies)
-- Safe to re-run.
-- =====================================================================

-- STEP 0 — Inspect what already exists BEFORE changing anything (avoid duplicate policies).
select tablename, policyname, roles, cmd, qual
from pg_policies
where schemaname = 'public' and tablename in ('category', 'products')
order by tablename, policyname;

-- STEP 1 — Let the API roles see the schema.
grant usage on schema public to anon, authenticated;

-- STEP 2 — Operation privileges: remove everything, then allow READ only.
--          No INSERT, UPDATE, DELETE or TRUNCATE for app users.
revoke all on table public.category, public.products from anon, authenticated;
grant select on table public.category, public.products to anon, authenticated;

-- STEP 3 — Keep Row Level Security on (no-op if already enabled).
alter table public.category enable row level security;
alter table public.products enable row level security;

-- STEP 4 — Row policies (SELECT only). Drop-then-create keeps this re-runnable
--          without creating a second copy of the same policy.
drop policy if exists "Public can read categories" on public.category;
create policy "Public can read categories"
  on public.category
  for select
  to anon, authenticated
  using (true);                    -- every category row is intentionally public

drop policy if exists "Public can read available products" on public.products;
create policy "Public can read available products"
  on public.products
  for select
  to anon, authenticated
  using (is_available = true);     -- hidden products never leave the database

-- STEP 5 — Verify.
-- 5a. Privileges: expect exactly one row per role per table, all 'SELECT'.
select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('category', 'products')
  and grantee in ('anon', 'authenticated')
order by table_name, grantee, privilege_type;

-- 5b. RLS: expect true for both tables.
select relname as table_name, relrowsecurity as rls_enabled
from pg_class
where relnamespace = 'public'::regnamespace and relname in ('category', 'products');

-- 5c. Policies: expect exactly the two SELECT policies above (plus any you had before, from STEP 0).
select tablename, policyname, roles, cmd, qual
from pg_policies
where schemaname = 'public' and tablename in ('category', 'products')
order by tablename, policyname;
