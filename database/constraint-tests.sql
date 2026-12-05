-- =====================================================================
-- CampusStore — Assignment 6: controlled constraint tests
-- Run each block ONE AT A TIME in the SQL Editor, after schema.sql.
-- Every test runs inside a transaction that is rolled back, so no rows are
-- left behind. Note: identity numbers used inside a rolled-back transaction
-- are NOT reused, so running these before seeding would make category ids
-- start above 1. The app never assumes sequential ids anyway.
-- =====================================================================

-- Test 1: a generated id is assigned automatically  -> EXPECT: success, returns a new id
begin;
insert into public.category (name, image)
values ('Constraint Test Category', 'https://placehold.co/400x300/png?text=Test')
returning id, name, created_at;
rollback;

-- Test 2: name is required  -> EXPECT: ERROR null value in column "name" ... violates not-null constraint
begin;
insert into public.category (name, image) values (null, 'https://placehold.co/400x300/png?text=Test');
rollback;

-- Test 3: duplicate category name  -> EXPECT: ERROR duplicate key value violates unique constraint "category_name_key"
begin;
insert into public.category (name, image) values ('Dup Test', 'https://placehold.co/1.png');
insert into public.category (name, image) values ('Dup Test', 'https://placehold.co/2.png');
rollback;

-- Test 4: negative price  -> EXPECT: ERROR new row ... violates check constraint "products_price_check"
begin;
with c as (
  insert into public.category (name, image) values ('Price Test', 'https://placehold.co/1.png') returning id
)
insert into public.products (name, image, quantity, price, category_id)
select 'Broken Pen', 'https://placehold.co/1.png', '1 pen', -10, id from c;
rollback;

-- Test 5: category that does not exist  -> EXPECT: ERROR insert ... violates foreign key constraint "products_category_id_fkey"
begin;
insert into public.products (name, image, quantity, price, category_id)
values ('Orphan Product', 'https://placehold.co/1.png', '1 unit', 10, 999999);
rollback;

-- Test 6: deleting a category that still has products
--   -> EXPECT: ERROR update or delete on table "category" violates RESTRICT setting of foreign key constraint "products_category_id_fkey"
begin;
with c as (
  insert into public.category (name, image) values ('Delete Test', 'https://placehold.co/1.png') returning id
)
insert into public.products (name, image, quantity, price, category_id)
select 'Linked Product', 'https://placehold.co/1.png', '1 unit', 10, id from c;
delete from public.category where name = 'Delete Test';
rollback;

-- Test 7: confirm RLS is enabled on both tables  -> EXPECT: relrowsecurity = true for both rows
select relname as table_name, relrowsecurity as rls_enabled
from pg_class
where relnamespace = 'public'::regnamespace and relname in ('category', 'products');
