# CampusStore (campusstore-mobile)

A campus-essentials **browsing** app built with Expo, React Native and Expo Router (TypeScript).
Students can explore stationery, snacks, study gear, bottles, room essentials and lab gear.

This is a browsing interface only. There is no cart, checkout, login, backend or storage — all
data lives in local TypeScript arrays, and the **ADD** button only shows a "cart coming soon" alert.

## Run it

```bash
npm install
cp .env.example .env   # then fill in YOUR Supabase project URL and PUBLISHABLE key
npx expo start      # press i (iOS simulator), a (Android emulator), w (web), or scan the QR code with Expo Go
npx tsc --noEmit    # typecheck
npx expo lint       # lint
```

## Milestones

Each milestone builds on the previous one in this same repository and is tagged.

| Tag | What it adds |
| --- | --- |
| `assignment-1` | Static Home shell: header, location row, search input, "Shop by Category" section |
| `assignment-2` | Controlled search with clear button and "Searching for" preview; typed `categories` data; reusable `CategoryCard` grid (flexWrap, 2 columns) with tap alerts |
| `assignment-3` | Root `Stack` + `(tabs)` native tab layout (Home, Explore); dynamic `category/[id]` route via `router.push`, `useLocalSearchParams`, `categories.find`; "Category not found" fallback |
| `assignment-4` | Typed `products` data linked by `categoryId`; reusable `ProductCard` (image, 2-line name, pack size, ₹ price, ADD); category screen filters products and renders them with ScrollView + map; ADD shows a product-specific "cart coming soon" alert |
| `assignment-5` | Two-column `FlatList` catalog (`keyExtractor`, `numColumns`, `columnWrapperStyle`, header and empty components); a valid empty category; a separate "not found" view; README with flow, models, tests and screenshots |

### Week 3 — Supabase backend

| Tag | What it adds |
| --- | --- |
| `assignment-6` | `database/schema.sql`: `category` and `products` tables with identity keys, NOT NULL / UNIQUE / CHECK constraints, a RESTRICT foreign key, RLS enabled; `database/constraint-tests.sql` |
| `assignment-7` | `database/seed.sql` (6 categories, 16 products, ids resolved by name, re-run safe), one product added by hand in the Table Editor, `database/queries.sql` (filter, ILIKE search, sort, JOIN, LEFT JOIN count, targeted UPDATE) and `database/query-results.md` |
| `assignment-8` | Read-only public Data API: `database/permissions.sql` (SELECT-only grants for `anon`/`authenticated`, RLS SELECT policies, verification queries), `database/availability-demo.sql`, Postman collection and security write-up in `docs/api/` |
| `assignment-9` | Supabase JS SDK: `utils/supabase.ts` (env-based client, readable error when unconfigured), `.env.example`, `Category` type in `src/types/category.ts` with id normalisation; Home fetches live categories in `useEffect` with cleanup and shows loading / error / empty states via a reusable `StatusMessage` |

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

- **One-to-many:** each product stores exactly one `category_id`; a category can have zero or many products.
- **No orphans:** the foreign key rejects a `category_id` that does not exist.
- **Safe deletes:** `ON DELETE RESTRICT` blocks deleting a category that still has products.
- **Valid prices:** `price` is numeric (so it can be sorted and compared) and cannot be negative.
- **RLS** is enabled on both tables; with no policies, the public API can read nothing.

### Setup order (in your own Supabase project → SQL Editor)

1. `database/schema.sql` — creates the tables (safe to re-run).
2. `database/constraint-tests.sql` — run each block separately; each one is rolled back.
3. `database/seed.sql` — 6 categories + 16 products (safe to re-run; duplicates are skipped).
4. **Table Editor → products → Insert row** (the manual insertion):
   `Collapsible Silicone Cup`, image `https://placehold.co/400x400/2A9D8F/FBF7F0/png?text=Silicone+Cup`,
   quantity `350 ml`, price `179`, category_id = the id of *Bottles & Flasks* (look it up in the category table).
5. `database/queries.sql` — the A7 query exercises. Expected results: `database/query-results.md`.
6. `database/permissions.sql` — read-only grants + RLS policies, then verification queries.
7. Postman: import `docs/api/CampusStore.postman_collection.json` and follow `docs/api/security.md`.

### Security model (summary)

- The app only ever holds the **project URL** and the **publishable key**. Both are public by design.
- `anon` and `authenticated` have **SELECT only** on `category` and `products`. Writes fail with `permission denied`.
- RLS is on. Policies let the public read every category and only products with `is_available = true`.
- The secret/service-role key and the database password never appear in the app or the repo.
  Details and test evidence: [`docs/api/security.md`](docs/api/security.md).

Images are **temporary** labelled placeholders (placehold.co PNG over HTTPS) until real photos exist.

Rolled-back inserts still consume identity numbers, so ids are not guaranteed to be 1, 2, 3…
The app never assumes sequential ids.

## Connecting the app (Assignment 9)

1. Run the SQL files in the setup order above in your Supabase project.
2. `cp .env.example .env` and fill in:

   ```text
   EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=<publishable key>
   ```

   `.env` is gitignored. Restart Expo after changing it, because `EXPO_PUBLIC_` values are baked in at bundle time.
3. Home shows one of four states:

   | State | When |
   | --- | --- |
   | Loading | the request is in flight |
   | Error | `.env` missing ("Supabase is not configured…"), network failure, or the API returned an error |
   | Empty | the request succeeded but there are no visible categories |
   | Grid | categories returned; numeric ids are converted to strings for `/category/[id]` |

**A9 checkpoint limitation:** the category detail screen still reads the temporary local arrays in
`src/data/`. Their ids (1–6) match what a fresh project gets when `seed.sql` runs right after
`schema.sql`. If your ids differ (`select id, name from category order by id;`), edit
`src/data/categories.ts` to match. Assignment 10 removes these files.

**Demonstrating the empty state safely:** point `.env` at a second test project whose `category`
table is empty. Or temporarily add `.eq('id', 0)` to the Home query, which returns zero rows, and
remove it afterwards.

## Navigation flow

```text
Root Stack (src/app/_layout.tsx)
├── (tabs)  ── native tab navigator (src/app/(tabs)/_layout.tsx)
│   ├── Home     (index.tsx)   search + category grid
│   │      └─ tap a CategoryCard ─► router.push({ pathname: '/category/[id]', params: { id } })
│   └── Explore  (explore.tsx) store hours and pickup counters
└── category/[id]  (pushed on the Stack, no tab bar, header Back button)
       ├─ id matches a category with products  ─► 2-column FlatList of ProductCards
       ├─ id matches a category with 0 products ─► ListEmptyComponent ("Nothing on this shelf yet")
       └─ id matches no category (e.g. /category/999) ─► "Category not found" view + Back to Home
```

## Folder tree

```text
src/
  app/
    _layout.tsx            root Stack
    (tabs)/
      _layout.tsx          tab layout (renders AppTabs)
      index.tsx            Home
      explore.tsx          Explore
    category/
      [id].tsx             one dynamic screen for every category
  components/
    CategoryCard.tsx       reusable category tile (category + onPress)
    ProductCard.tsx        reusable product card (product + onAdd)
    app-tabs.tsx           native tabs (iOS/Android)
    app-tabs.web.tsx       tab bar for web
    animated-icon*.tsx, themed-*.tsx   kept from the Expo template (splash / web tab bar)
  constants/
    colors.ts              CampusStore palette
    theme.ts               template theme values used by the web tab bar
  data/
    categories.ts          Category type + 6 categories
    products.ts            Product type + 14 products
docs/screenshots/          screenshots used below
```

## TypeScript models

```ts
// src/data/categories.ts
export type Category = {
  id: string;     // used in the route: /category/<id>
  name: string;
  image: string;  // remote image URL
};

// src/data/products.ts
export type Product = {
  id: string;
  categoryId: string; // must equal a Category.id; this is how products link to a category
  name: string;
  price: number;      // numeric in data, "₹" added in the UI
  quantity: string;   // pack size, e.g. "Pack of 5"
  image: string;
};

// Component props
type CategoryCardProps = { category: Category; onPress: (category: Category) => void };
type ProductCardProps  = { product: Product;  onAdd: (product: Product) => void };
```

Catalog: 6 categories (5 stocked + "Lab & Safety Gear", which is intentionally empty) and
14 products, with 2–3 products in each stocked category.

## Test scenarios

| # | Scenario | Steps | Expected |
| - | --- | --- | --- |
| 1 | App opens | `npx expo start`, open on phone/emulator | Home shows header, location, search, category grid; tab bar shows Home and Explore |
| 2 | Controlled search | Type `graph paper` | Clear (✕) button appears; "Searching for: graph paper" preview shows; categories are **not** filtered |
| 3 | Whitespace only | Type three spaces | ✕ appears (input is not empty) but no preview (trimmed text is empty) |
| 4 | Clear | Tap ✕ | Input empties, ✕ and preview disappear |
| 5 | Category navigation | Tap each of the 6 category cards | Category screen opens with the matching header title |
| 6 | Correct filtering | Open Stationery, Snacks, Study Gear, Bottles, Room Essentials | Only that category's products appear (e.g. Bottles shows only the Steel Bottle and the Chai Flask) |
| 7 | Two-column grid | Open any stocked category | Two cards per row; an odd last card stays half width |
| 8 | ADD placeholder | Tap ADD on any product (phone/emulator) | Alert "Cart coming soon" naming that exact product and price; nothing else changes |
| 9 | Valid empty category | Tap "Lab & Safety Gear" | Header + "0 items" + "Nothing on this shelf yet" card |
| 10 | Invalid category | Web: open `http://localhost:8081/category/999`. Expo Go: open `exp://<your-LAN-IP>:8081/--/category/999` | Different "Category not found" view with Back to Home; no crash |
| 11 | Back | From any category, use the header back arrow / Back to Home | Returns to Home with tabs visible |
| 12 | Tabs | Switch to Explore and back | Explore shows store info; Home and all features above still work |

Note: on **web**, React Native's `Alert` does not show a dialog, so test ADD on a phone or emulator.

## Screenshots

Captured from the web build at phone size.

| Home | Search preview | Category (FlatList) |
| --- | --- | --- |
| ![Home](docs/screenshots/home.png) | ![Search preview](docs/screenshots/home-search.png) | ![Category](docs/screenshots/category.png) |

| Valid empty category | Invalid category ID | Explore tab |
| --- | --- | --- |
| ![Empty category](docs/screenshots/empty.png) | ![Category not found](docs/screenshots/invalid.png) | ![Explore](docs/screenshots/explore.png) |

## Images

Category and product images are labelled placeholders from `placehold.co`. If an image fails to
load (for example, offline), the card shows a text fallback instead of a blank box.
