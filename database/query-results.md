# CampusStore — Assignment 7 query results

These results come from a **dry run on a local PostgreSQL 18 database**, in this order:
`schema.sql`, `constraint-tests.sql`, `seed.sql` (run **twice**, to show it creates no duplicates),
one product inserted by hand, then `queries.sql`.

Your Supabase project will show the **same names, prices and counts**. The **id numbers will be
different**: identity values are never reused, so the rolled-back constraint tests and the second
seed run both skipped ids. That is why every query resolves categories by name instead of assuming
`id = 1, 2, 3…`.

## Summary

| Question | Result |
| --- | --- |
| Categories / products | 6 categories, 17 products (16 from `seed.sql` + 1 added by hand) |
| Seed run twice | Still 6 / 16 — `ON CONFLICT DO NOTHING` skipped the duplicates |
| Products in Stationery | 3 (Fluorescent Highlighters, Gel Pens, Spiral Notebook) |
| `ilike '%chai%'` | Leak-proof Chai Flask, Masala Chai Premix |
| Price below ₹100 | 6 products, cheapest first: Chikki ₹30 → Makhana ₹99 |
| Count per category | Bottles & Flasks 3, Hostel Room Essentials 4, **Lab & Safety Gear 0**, Snacks & Chai 4, Stationery 3, Study Gear 3 |
| Odd-count categories | Stationery (3), Study Gear (3), Bottles & Flasks (3) |
| Targeted image update | `UPDATE … RETURNING` returned 1 row; only "Steel Insulated Bottle" has the `v2` image |

The product added by hand (in Supabase, use the **Table Editor**, not SQL):

| name | image | quantity | price | category_id |
| --- | --- | --- | --- | --- |
| Collapsible Silicone Cup | `https://placehold.co/400x400/2A9D8F/FBF7F0/png?text=Silicone+Cup` | 350 ml | 179 | the id of **Bottles & Flasks** |

## Full output

```text
select id, name, image, created_at
from public.category
order by id;
 id |          name          |                                image                                |            created_at            
----+------------------------+---------------------------------------------------------------------+----------------------------------
  7 | Stationery             | https://placehold.co/400x300/0F4C5C/FBF7F0/png?text=Stationery      | 2026-12-07 16:50:13.557883+05:30
  8 | Snacks & Chai          | https://placehold.co/400x300/F2A541/1B1B1B/png?text=Snacks          | 2026-12-07 16:50:13.557883+05:30
  9 | Study Gear             | https://placehold.co/400x300/3D5A80/FBF7F0/png?text=Study+Gear      | 2026-12-07 16:50:13.557883+05:30
 10 | Bottles & Flasks       | https://placehold.co/400x300/2A9D8F/FBF7F0/png?text=Bottles         | 2026-12-07 16:50:13.557883+05:30
 11 | Hostel Room Essentials | https://placehold.co/400x300/9C6644/FBF7F0/png?text=Room+Essentials | 2026-12-07 16:50:13.557883+05:30
 12 | Lab & Safety Gear      | https://placehold.co/400x300/6D597A/FBF7F0/png?text=Lab+Gear        | 2026-12-07 16:50:13.557883+05:30
(6 rows)

select id, name, quantity, price, category_id, stock, is_available
from public.products
order by id;
 id |                 name                  |     quantity      | price  | category_id | stock | is_available 
----+---------------------------------------+-------------------+--------+-------------+-------+--------------
  4 | Gel Pens — Blue & Black               | Pack of 4         |  60.00 |           7 |   150 | t
  5 | Fluorescent Highlighters              | Pack of 5         | 120.00 |           7 |    80 | t
  6 | Spiral A5 Ruled Notebook (200 pages)  | 1 notebook        |  85.00 |           7 |   120 | t
  7 | Masala Chai Premix                    | Box of 10 sachets |  85.00 |           8 |    90 | t
  8 | Roasted Makhana — Peri Peri           | 80 g              |  99.00 |           8 |    60 | t
  9 | Instant Cup Noodles                   | 70 g cup          |  45.00 |           8 |   180 | t
 10 | Masala Peanut Chikki                  | 100 g             |  30.00 |           8 |   200 | t
 11 | Engineering Drawing Kit               | Set of 7          | 299.00 |           9 |    40 | t
 12 | Clip Desk Lamp with USB Charging      | 1 lamp            | 549.00 |           9 |    30 | t
 13 | Scientific Calculator (Exam Approved) | 1 unit            | 749.00 |           9 |    25 | t
 14 | Leak-proof Chai Flask                 | 350 ml            | 349.00 |          10 |    35 | t
 15 | Steel Insulated Bottle                | 750 ml            | 399.00 |          10 |    50 | t
 16 | Plastic Clothes Hangers               | Pack of 12        | 149.00 |          11 |    65 | t
 17 | Cork Pin-up Board                     | 45 × 30 cm        | 199.00 |          11 |    55 | t
 18 | 5-Socket Extension Board              | 1.5 m cord        | 399.00 |          11 |    70 | t
 19 | Foldable Laundry Basket               | 40 L              | 249.00 |          11 |    45 | t
 36 | Collapsible Silicone Cup              | 350 ml            | 179.00 |          10 |     0 | t
(17 rows)

select p.id, p.name, p.quantity, p.price
from public.products p
where p.category_id = (select id from public.category where name = 'Stationery')
order by p.name;
 id |                 name                 |  quantity  | price  
----+--------------------------------------+------------+--------
  5 | Fluorescent Highlighters             | Pack of 5  | 120.00
  4 | Gel Pens — Blue & Black              | Pack of 4  |  60.00
  6 | Spiral A5 Ruled Notebook (200 pages) | 1 notebook |  85.00
(3 rows)

select id, name, price
from public.products
where name ilike '%chai%'
order by name;
 id |         name          | price  
----+-----------------------+--------
 14 | Leak-proof Chai Flask | 349.00
  7 | Masala Chai Premix    |  85.00
(2 rows)

select id, name, price
from public.products
where price < 100
order by price asc, name;
 id |                 name                 | price 
----+--------------------------------------+-------
 10 | Masala Peanut Chikki                 | 30.00
  9 | Instant Cup Noodles                  | 45.00
  4 | Gel Pens — Blue & Black              | 60.00
  7 | Masala Chai Premix                   | 85.00
  6 | Spiral A5 Ruled Notebook (200 pages) | 85.00
  8 | Roasted Makhana — Peri Peri          | 99.00
(6 rows)

select id, name, price
from public.products
order by price asc, name;
 id |                 name                  | price  
----+---------------------------------------+--------
 10 | Masala Peanut Chikki                  |  30.00
  9 | Instant Cup Noodles                   |  45.00
  4 | Gel Pens — Blue & Black               |  60.00
  7 | Masala Chai Premix                    |  85.00
  6 | Spiral A5 Ruled Notebook (200 pages)  |  85.00
  8 | Roasted Makhana — Peri Peri           |  99.00
  5 | Fluorescent Highlighters              | 120.00
 16 | Plastic Clothes Hangers               | 149.00
 36 | Collapsible Silicone Cup              | 179.00
 17 | Cork Pin-up Board                     | 199.00
 19 | Foldable Laundry Basket               | 249.00
 11 | Engineering Drawing Kit               | 299.00
 14 | Leak-proof Chai Flask                 | 349.00
 18 | 5-Socket Extension Board              | 399.00
 15 | Steel Insulated Bottle                | 399.00
 12 | Clip Desk Lamp with USB Charging      | 549.00
 13 | Scientific Calculator (Exam Approved) | 749.00
(17 rows)

select p.id, p.name as product, c.name as category, p.price
from public.products p
join public.category c on c.id = p.category_id
order by c.name, p.name;
 id |                product                |        category        | price  
----+---------------------------------------+------------------------+--------
 36 | Collapsible Silicone Cup              | Bottles & Flasks       | 179.00
 14 | Leak-proof Chai Flask                 | Bottles & Flasks       | 349.00
 15 | Steel Insulated Bottle                | Bottles & Flasks       | 399.00
 18 | 5-Socket Extension Board              | Hostel Room Essentials | 399.00
 17 | Cork Pin-up Board                     | Hostel Room Essentials | 199.00
 19 | Foldable Laundry Basket               | Hostel Room Essentials | 249.00
 16 | Plastic Clothes Hangers               | Hostel Room Essentials | 149.00
  9 | Instant Cup Noodles                   | Snacks & Chai          |  45.00
  7 | Masala Chai Premix                    | Snacks & Chai          |  85.00
 10 | Masala Peanut Chikki                  | Snacks & Chai          |  30.00
  8 | Roasted Makhana — Peri Peri           | Snacks & Chai          |  99.00
  5 | Fluorescent Highlighters              | Stationery             | 120.00
  4 | Gel Pens — Blue & Black               | Stationery             |  60.00
  6 | Spiral A5 Ruled Notebook (200 pages)  | Stationery             |  85.00
 12 | Clip Desk Lamp with USB Charging      | Study Gear             | 549.00
 11 | Engineering Drawing Kit               | Study Gear             | 299.00
 13 | Scientific Calculator (Exam Approved) | Study Gear             | 749.00
(17 rows)

select c.id, c.name as category, count(p.id) as product_count
from public.category c
left join public.products p on p.category_id = c.id
group by c.id, c.name
order by c.name;
 id |        category        | product_count 
----+------------------------+---------------
 10 | Bottles & Flasks       |             3
 11 | Hostel Room Essentials |             4
 12 | Lab & Safety Gear      |             0
  8 | Snacks & Chai          |             4
  7 | Stationery             |             3
  9 | Study Gear             |             3
(6 rows)

select p.id, p.name, p.image
from public.products p
join public.category c on c.id = p.category_id
where c.name = 'Bottles & Flasks' and p.name = 'Steel Insulated Bottle';
 id |          name          |                              image                               
----+------------------------+------------------------------------------------------------------
 15 | Steel Insulated Bottle | https://placehold.co/400x400/2A9D8F/FBF7F0/png?text=Steel+Bottle
(1 row)

update public.products
set image = 'https://placehold.co/400x400/2A9D8F/FBF7F0/png?text=Steel+Bottle+v2'
where name = 'Steel Insulated Bottle'
  and category_id = (select id from public.category where name = 'Bottles & Flasks')
returning id, name, image;
 id |          name          |                                image                                
----+------------------------+---------------------------------------------------------------------
 15 | Steel Insulated Bottle | https://placehold.co/400x400/2A9D8F/FBF7F0/png?text=Steel+Bottle+v2
(1 row)

select id, name, image
from public.products
where image like '%v2%';
 id |          name          |                                image                                
----+------------------------+---------------------------------------------------------------------
 15 | Steel Insulated Bottle | https://placehold.co/400x400/2A9D8F/FBF7F0/png?text=Steel+Bottle+v2
(1 row)

```
