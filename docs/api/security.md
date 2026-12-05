# CampusStore — Data API security (Assignment 8)

The catalogue is **publicly readable**, but no app user can create, edit or delete categories or
products.

## Which keys go where

| Value | Where it lives | Why |
| --- | --- | --- |
| Project URL (`https://<ref>.supabase.co`) | App (`.env` → `EXPO_PUBLIC_SUPABASE_URL`), Postman | Just an address. Public by design. |
| **Publishable key** (`sb_publishable_…`, or the legacy anon key) | App (`EXPO_PUBLIC_SUPABASE_KEY`), Postman | Identifies the project and makes requests run as the low-privilege `anon` role. Anyone who unpacks the app can read it, so it must only ever unlock what we *want* public. |
| Secret / `service_role` key | **Never** in the app, Postman exports or Git | Bypasses RLS and grants: full read/write access to every table. |
| Database password | **Never** in the app, Postman exports or Git | Direct Postgres login as an owner role. |

Anything prefixed `EXPO_PUBLIC_` is compiled into the app bundle. That is fine for the URL and the
publishable key, and fatal for the secret key or the password.

## Three separate layers

1. **Table exposure (Data API).** Supabase's REST API (PostgREST) serves tables in the exposed
   `public` schema, but only to roles that have privileges on them. *Exposed* means "reachable",
   not "allowed".
2. **Operation privileges (GRANT).** These decide which SQL operations a role may run at all.
   `permissions.sql` revokes everything from `anon` and `authenticated`, then grants **SELECT
   only**. A PATCH/POST/DELETE fails with `42501 permission denied` before any row is touched.
3. **Row policies (RLS).** These decide which rows a permitted SELECT can see. With RLS on and no
   policy, SELECT returns **an empty list, not an error**. Our policies allow every category and
   only products where `is_available = true`.

A SQL Editor query does **not** prove public access. The SQL Editor runs as the `postgres` owner,
which bypasses RLS and has every privilege. Public access has to be tested through the API with the
publishable key, as below.

## Verification already run (local PostgreSQL 18 dry run)

These are the same SQL files, run against a local database with the Supabase roles `anon` and
`authenticated` created. The roles started out with **all** privileges (the old Supabase default).

| Check | Result |
| --- | --- |
| `anon` SELECT with RLS on and **no policy** | `0` rows (no error) |
| Privileges after `permissions.sql` | `anon` and `authenticated`: `SELECT` on both tables, nothing else |
| `anon` / `authenticated` read | 6 categories, 17 products |
| `UPDATE products SET price = price …` as `anon` and `authenticated` | `ERROR: permission denied for table products` |
| `INSERT INTO products …` as both roles | `ERROR: permission denied for table products` |
| `DELETE FROM category` as both roles | `ERROR: permission denied for table category` |
| `is_available = false` on Cork Pin-up Board | `anon` sees 16 products, Cork board hidden; restored → 17 |
| `permissions.sql` run twice | No duplicate policies (drop-if-exists + create) |

## Supabase + Postman evidence (fill in from your own project)

Import `docs/api/CampusStore.postman_collection.json`, then set the collection variables
`supabase_url`, `publishable_key`, `category_id`, `product_id` and `product_price`. Clear the key
before exporting or screenshotting anything.

Requests use **only** the `apikey` header with the publishable key.

| # | Request | Expected | Your result |
| - | --- | --- | --- |
| 1 | `GET /rest/v1/category?select=id,name,image&order=id.asc` | 200, 6 categories | |
| 2 | `GET /rest/v1/products?select=id,name,image,quantity,price,category_id&order=id.asc` | 200, 17 products | |
| 3 | `GET /rest/v1/products?select=id,name,price,category_id&category_id=eq.<Stationery id>` | 200, 3 rows, all that category | |
| 4 | `GET /rest/v1/products?select=id,name,price&price=lt.100&order=price.asc` | 200, 6 rows, ₹30 → ₹99 | |
| 5 | `PATCH /rest/v1/products?id=eq.<id>` body `{"price": <current price>}` | **401/403**, `"code":"42501"`, `permission denied for table products` | |
| 6 | `GET /rest/v1/products?select=id,name,price&id=eq.<id>` | 200, price unchanged | |
| 7 | Run `database/availability-demo.sql` step A, repeat request 2 | 16 products, Cork Pin-up Board missing | |
| 8 | Run step B, repeat request 2 | 17 products again | |

The same checks with `curl` (replace the placeholders, and don't commit real values):

```bash
URL="https://<project-ref>.supabase.co"
KEY="<publishable key>"

curl -s "$URL/rest/v1/category?select=id,name,image&order=id.asc" -H "apikey: $KEY"
curl -s "$URL/rest/v1/products?select=id,name,price&price=lt.100&order=price.asc" -H "apikey: $KEY"

# must be denied
curl -s -i -X PATCH "$URL/rest/v1/products?id=eq.<id>" \
  -H "apikey: $KEY" -H "Content-Type: application/json" -d '{"price": <current price>}'
```

Also run `database/permissions.sql` STEP 5 in the SQL Editor and screenshot the three verification
results (privileges, RLS, policies).
