-- =====================================================================
-- CampusStore — Assignment 6: relational schema
-- Run once in the Supabase SQL Editor of YOUR OWN development project.
-- Safe to re-run: "if not exists" prevents duplicate tables/indexes.
-- =====================================================================

-- One category has many products (one-to-many).
create table if not exists public.category (
  id         bigint generated always as identity primary key,  -- database creates the id
  name       text        not null unique,                        -- no two categories share a name
  image      text        not null,                               -- HTTPS image URL
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id           bigint generated always as identity primary key,
  name         text          not null,
  image        text          not null,
  quantity     text          not null,                            -- pack size, e.g. 'Pack of 5'
  price        numeric(10,2) not null check (price >= 0),         -- rupees; negative prices rejected
  category_id  bigint        not null
               references public.category (id) on delete restrict, -- no orphans; a used category cannot be deleted
  stock        integer       not null default 0 check (stock >= 0),
  is_available boolean       not null default true,             -- hidden from the public API when false
  created_at   timestamptz   not null default now(),
  -- the same product name cannot appear twice in one category (keeps seeds from duplicating rows)
  constraint products_category_name_unique unique (category_id, name)
);

-- Speeds up "products in this category" lookups used by the app.
create index if not exists products_category_id_idx on public.products (category_id);

-- Row Level Security: with RLS on and no policies, the public API can read nothing.
-- Read-only SELECT policies are added in permissions.sql (Assignment 8). No write policies, ever.
alter table public.category enable row level security;
alter table public.products enable row level security;
