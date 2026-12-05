# CampusStore (campusstore-mobile)

A campus-essentials **browsing** app built with Expo, React Native, Expo Router and TypeScript.
Students explore stationery, snacks, study gear, bottles, room essentials and lab gear.

Since Assignment 10 the whole catalogue lives in a **Supabase (PostgreSQL)** database, so the campus
shop can change categories and products without rebuilding the app. The app is **read-only**: there
is no cart, checkout, login or persistence, and **ADD** only shows a "cart coming soon" alert.

## Quick start

```bash
npm install
cp .env.example .env    # fill in YOUR Supabase project URL and PUBLISHABLE key (see below)
npx expo start          # i = iOS simulator, a = Android emulator, w = web, or scan the QR code with Expo Go
npx tsc --noEmit        # typecheck
npx expo lint           # lint
```

Without a `.env`, the app still opens and shows "Supabase is not configured…" instead of crashing.

## Milestones

Each milestone builds on the previous one in this same repository and is tagged.

### Weeks 1–2 — local app

| Tag | What it adds |
| --- | --- |
| `assignment-1` | Static Home shell: header, location row, search input, "Shop by Category" section |
| `assignment-2` | Controlled search with clear button and "Searching for" preview; typed category data; reusable `CategoryCard` grid (flexWrap, 2 columns) with tap alerts |
| `assignment-3` | Root `Stack` + `(tabs)` native tab layout (Home, Explore); dynamic `category/[id]` route via `router.push` and `useLocalSearchParams`; "Category not found" fallback |
| `assignment-4` | Typed product data; reusable `ProductCard` (image, 2-line name, pack size, ₹ price, ADD); filtered products with ScrollView + map; product-specific ADD alert |
| `assignment-5` | Two-column `FlatList` (`keyExtractor`, `numColumns`, `columnWrapperStyle`, header and empty components); valid empty category vs separate "not found" view |

### Week 3 — Supabase backend and live catalogue

| Tag | What it adds |
| --- | --- |
| `assignment-6` | `database/schema.sql`: `category` and `products` with identity keys, NOT NULL / UNIQUE / CHECK constraints, RESTRICT foreign key, RLS enabled; `database/constraint-tests.sql` |
| `assignment-7` | `database/seed.sql` (6 categories, 16 products, ids resolved by name, re-run safe), one product added in the Table Editor, `database/queries.sql` and `database/query-results.md` |
| `assignment-8` | `database/permissions.sql` (SELECT-only grants, RLS SELECT policies, verification), `database/availability-demo.sql`, Postman collection and security write-up in `docs/api/` |
| `assignment-9` | `@supabase/supabase-js`, `utils/supabase.ts`, `.env.example`, `src/types/category.ts`; Home loads live categories with loading / error / empty states |
| `assignment-10` | `src/types/product.ts`; category screen loads the category (`maybeSingle`) and its products (`eq('category_id', …)`) in parallel with `Promise.all`, refetches when the route id changes, ignores stale responses; layout-only spacer for odd grids; local catalogue files removed |

## Architecture

```text
┌──────────── Expo app (read-only) ────────────┐        ┌──────── Supabase project ─────────┐
│ Home (tabs)/index.tsx                         │        │ Data API (PostgREST)  /rest/v1    │
│   useEffect → from('category').select(...)  ──┼─HTTPS─►│   role: anon (publishable key)    │
│ Category category/[id].tsx                    │        │   GRANT SELECT only               │
│   useEffect([id]) → Promise.all([             │        │   RLS SELECT policies             │
│     from('category').eq('id', id).maybeSingle │        │ PostgreSQL                        │
│     from('products').eq('category_id', id) ]) │        │   public.category 1──< products   │
│ utils/supabase.ts  ← .env (URL + publishable) │        └───────────────────────────────────┘
└───────────────────────────────────────────────┘
```

- **No local catalogue:** `src/data/` was deleted in A10. Every category and product comes from Supabase.
- **ID normalisation:** Postgres ids are numbers. They are converted to strings (`toCategory`,
  `toProduct`) because route params are strings. The category screen converts the param back to a
  number for the query. Prices are converted with `Number(...)`.
- **Server-side filtering:** the category screen asks the database for one category's products
  (`eq('category_id', id)`) instead of downloading everything and filtering in the app.

### Screen states

| Screen | Loading | Request error | Not found | Empty | Data |
| --- | --- | --- | --- | --- | --- |
| Home | spinner card | error card (missing `.env`, network, API error) | — | "No categories yet" | 2-column `CategoryCard` grid |
| Category | spinner card | "Couldn't load this category" + Back | "Category not found" (unknown or non-numeric id) | "Nothing on this shelf yet" (`ListEmptyComponent`) | 2-column `FlatList` of `ProductCard`s |

The category screen tags each result with the id it was loaded for (`forId`). When the route id
changes, a result for the old id is ignored, so the screen shows loading instead of the previous
category's products. The effect cleanup sets `isActive = false`, so a slow response that arrives
after leaving the screen is thrown away.

**Odd product counts:** with `numColumns={2}` and `flex: 1` cells, a lone last card would stretch to
full width. The screen appends one `{ id: 'layout-spacer', isSpacer: true }` cell to the **FlatList
data only**, never to the database. The header count uses `products.length`, so the spacer is not
counted.

## Database (Supabase / PostgreSQL)

### Relationship

```text
category (1) ──────────────< (many) products
  id  bigint identity PK          id           bigint identity PK
  name text NOT NULL UNIQUE       name         text NOT NULL
  image text NOT NULL             image        text NOT NULL
  created_at timestamptz          quantity     text NOT NULL        (pack size)
                                  price        numeric(10,2) NOT NULL CHECK (price >= 0)
                                  category_id  bigint NOT NULL  FK -> category.id  ON DELETE RESTRICT
                                  stock        integer NOT NULL DEFAULT 0 CHECK (stock >= 0)
                                  is_available boolean NOT NULL DEFAULT true
                                  created_at   timestamptz
                                  UNIQUE (category_id, name)
```

- **One-to-many:** each product stores exactly one `category_id`; a category has zero or many products.
- **No orphans:** the foreign key rejects a `category_id` that does not exist.
- **Safe deletes:** `ON DELETE RESTRICT` blocks deleting a category that still has products.
- **Numeric price, text quantity:** price must be sorted, compared and summed; quantity is a label
  ("Pack of 5", "750 ml").

### Setup (your own Supabase development project → SQL Editor)

1. **Create a project** at supabase.com. Under **Data API**, make sure the `public` schema is exposed.
2. `database/schema.sql` — tables, constraints, RLS (safe to re-run).
3. `database/seed.sql` — 6 categories + 16 products (safe to re-run; duplicates are skipped).
4. **Table Editor → products → Insert row** (the manual insertion):
   `Collapsible Silicone Cup`, image `https://placehold.co/400x400/2A9D8F/FBF7F0/png?text=Silicone+Cup`,
   quantity `350 ml`, price `179`, category_id = the id of *Bottles & Flasks*.
5. `database/constraint-tests.sql` — run each block on its own; every block is rolled back.
6. `database/queries.sql` — the A7 query exercises. Expected results: `database/query-results.md`.
7. `database/permissions.sql` — read-only grants + RLS policies, then the verification queries.
8. Postman: import `docs/api/CampusStore.postman_collection.json` and follow `docs/api/security.md`.

Identity numbers are never reused (rolled-back and skipped inserts use them up), so ids may not be
1, 2, 3…. Nothing in the app or the SQL assumes they are.

### Environment variables

```text
# .env  (gitignored — copy from .env.example)
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=<publishable key: sb_publishable_... or the legacy anon key>
```

Find both under **Project Settings → API Keys / Data API**. Restart Expo after editing `.env`,
because `EXPO_PUBLIC_` values are compiled into the bundle.

### Security model

- The app holds only the **project URL** and the **publishable key**. Both are public by design.
- `anon` and `authenticated` have **SELECT only** on `category` and `products`. Writes fail with
  `42501 permission denied` (HTTP 401/403).
- **RLS** is on. Policies allow reading every category and only products with `is_available = true`.
- The **secret/service-role key** and the **database password** are never used by the app and never committed.
- Full explanation (exposure vs privileges vs policies) and evidence: [`docs/api/security.md`](docs/api/security.md).

## Folder tree

```text
campusstore-mobile/
  database/
    schema.sql              tables, constraints, RLS            (A6)
    constraint-tests.sql    rolled-back constraint checks       (A6)
    seed.sql                campus catalogue                    (A7)
    queries.sql             SQL exercises                       (A7)
    query-results.md        documented query output             (A7)
    permissions.sql         grants + RLS policies + checks      (A8)
    availability-demo.sql   hide/restore one product            (A8)
  docs/
    api/                    Postman collection + security write-up (A8)
    screenshots/
  utils/
    supabase.ts             Supabase client from .env           (A9)
  src/
    app/
      _layout.tsx           root Stack
      (tabs)/_layout.tsx    native tabs (Home, Explore)
      (tabs)/index.tsx      Home: search preview + live categories
      (tabs)/explore.tsx    store info
      category/[id].tsx     live category + products
    components/
      CategoryCard.tsx      reusable category tile (category + onPress)
      ProductCard.tsx       reusable product card (product + onAdd)
      StatusMessage.tsx     loading / error / empty card
      app-tabs*.tsx, animated-icon*.tsx, themed-*.tsx   from the Expo template
    constants/colors.ts     CampusStore palette
    types/
      category.ts           Category, CategoryRow, toCategory
      product.ts            Product, ProductRow, toProduct
  .env.example
  .gitignore
  README.md
```

## TypeScript models

```ts
// src/types/category.ts
export type Category    = { id: string; name: string; image: string };
export type CategoryRow = { id: number; name: string; image: string };   // as returned by Supabase

// src/types/product.ts
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string;   // equals a Category.id
  quantity: string;      // pack size
  price: number;         // ₹ is added in the UI
};
export type ProductRow = { id: number; name: string; image: string; category_id: number; quantity: string; price: number | string };

// Component props
type CategoryCardProps = { category: Category; onPress: (category: Category) => void };
type ProductCardProps  = { product: Product;  onAdd: (product: Product) => void };
```

## Test scenarios

| # | Scenario | Steps | Expected |
| - | --- | --- | --- |
| 1 | Live Home | Start the app with a valid `.env` | Spinner, then 6 category cards from Supabase |
| 2 | Missing config | Rename `.env`, restart Expo | "Supabase is not configured…" card; search still works; no crash |
| 3 | Request failure | Put a wrong project URL in `.env`, or go offline | "Couldn't load categories: …" |
| 4 | Empty catalogue | Point `.env` at an empty test project (or temporarily add `.eq('id', 0)` to the Home query) | "No categories yet" |
| 5 | Search preview | Type `  pens `, then tap ✕ | "Searching for: pens" (trimmed); ✕ clears both; categories are not filtered |
| 6 | Category products | Open each category | Only its products; header count matches (Stationery 3, Snacks & Chai 4, Study Gear 3, Bottles & Flasks 3, Hostel Room Essentials 4) |
| 7 | Odd grid | Open Stationery (3) | Two cards in row 1; the third card stays half width; count says 3 |
| 8 | Valid empty category | Open Lab & Safety Gear | "0 items on the shelf" + "Nothing on this shelf yet" |
| 9 | Unknown id | Open `/category/999` (web) or `exp://<LAN-IP>:8081/--/category/999` (Expo Go) | "Category not found" + Back to Home |
| 10 | Non-numeric id | Open `/category/abc` | "Category not found" (no request is sent) |
| 11 | Live update | In Supabase, change a product's price, then reopen its category | New price shows, no source edit |
| 12 | Live insert | Insert a product into Stationery, then reopen Stationery | It appears; count is 4 (even, so no spacer) |
| 13 | Live category edit | Rename a category, then reload the app | Home shows the new name |
| 14 | Switching + Back | Home → Snacks → Back → Bottles | Bottles shows only bottle products, never Snacks items; Back returns Home with tabs |
| 15 | ADD | Tap ADD on a phone/emulator | Alert "Cart coming soon" naming that product and price; nothing is written to the database |
| 16 | Hidden product | Run `availability-demo.sql` step A, reopen Hostel Room Essentials | Cork Pin-up Board is gone (3 items); step B restores it |

React Native's `Alert` shows no dialog on **web**, so test ADD on a phone or emulator.

### Test evidence from development

- **SQL** (schema, constraint tests, seed ×2, queries, permissions, availability demo) was run on a
  local PostgreSQL 18 database with Supabase's `anon` and `authenticated` roles created. Results:
  `database/query-results.md` and `docs/api/security.md`.
- **App** (scenarios 1–14) was run in a phone-sized headless browser. It talked through the real
  Supabase SDK to a local stand-in for the `/rest/v1` API that serves the seeded rows (read as
  `anon`, so RLS applied) and can simulate empty and error responses. All 14 behaved as expected.
- **Still to capture in your own Supabase project:** Postman runs (`docs/api/security.md`),
  screenshots of the verification queries, scenario 15 on a device, and the demo video.

## Screenshots

Captured from the web build at phone size. The error screenshot is a simulated server failure.

| Home (live categories) | Search preview | Category (odd count + spacer) |
| --- | --- | --- |
| ![Home](docs/screenshots/home.png) | ![Search preview](docs/screenshots/home-search.png) | ![Category](docs/screenshots/category.png) |

| Valid empty category | Unknown category id | Request failure |
| --- | --- | --- |
| ![Empty category](docs/screenshots/empty.png) | ![Category not found](docs/screenshots/invalid.png) | ![Request error](docs/screenshots/error.png) |

| Explore tab |
| --- |
| ![Explore](docs/screenshots/explore.png) |

## Known limitations

- **Images:** category and product images are **temporary** labelled placeholders from
  `placehold.co` over HTTPS. If the host is slow or the device is offline, cards show a text fallback.
  Swap in real photo URLs by updating the `image` column; no app change is needed.
- **Refresh:** data loads when a screen opens. Home loads once per mount (reload the app to see
  category edits); a category reloads every time it is opened. There is no pull-to-refresh or realtime.
- **Web dev build:** the first load in a browser can show the spinner for a few seconds while the bundle compiles.
- **No writes:** ADD is only an alert. There is no cart, login or persistence, by design.
