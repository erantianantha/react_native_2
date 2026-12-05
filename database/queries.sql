-- =====================================================================
-- CampusStore — Assignment 7: SQL query exercises
-- Read-only except Q7, which updates exactly ONE row.
-- =====================================================================

-- Q1a. All categories
select id, name, image, created_at
from public.category
order by id;

-- Q1b. All products
select id, name, quantity, price, category_id, stock, is_available
from public.products
order by id;

-- Q2. Products belonging to one selected category (resolved by name, no hard-coded id)
select p.id, p.name, p.quantity, p.price
from public.products p
where p.category_id = (select id from public.category where name = 'Stationery')
order by p.name;

-- Q3. Case-insensitive partial name search ('CHAI', 'chai' and 'Chai' all match)
select id, name, price
from public.products
where name ilike '%chai%'
order by name;

-- Q4a. Products priced below ₹100, cheapest first
select id, name, price
from public.products
where price < 100
order by price asc, name;

-- Q4b. Every product sorted by ascending price
select id, name, price
from public.products
order by price asc, name;

-- Q5. Join products to their category names
select p.id, p.name as product, c.name as category, p.price
from public.products p
join public.category c on c.id = p.category_id
order by c.name, p.name;

-- Q6. Count products per category, INCLUDING categories with no products
--     (LEFT JOIN keeps the category; count(p.id) counts 0 when there is no match)
select c.id, c.name as category, count(p.id) as product_count
from public.category c
left join public.products p on p.category_id = c.id
group by c.id, c.name
order by c.name;

-- Q7. Targeted update of ONE product's image, then verify.
--     The WHERE clause matches one row only: (category_id, name) is UNIQUE.
--     Run the SELECT first to see the current value.
select p.id, p.name, p.image
from public.products p
join public.category c on c.id = p.category_id
where c.name = 'Bottles & Flasks' and p.name = 'Steel Insulated Bottle';

update public.products
set image = 'https://placehold.co/400x400/2A9D8F/FBF7F0/png?text=Steel+Bottle+v2'
where name = 'Steel Insulated Bottle'
  and category_id = (select id from public.category where name = 'Bottles & Flasks')
returning id, name, image;

-- Verify: only that row has the new image; every other product is unchanged.
select id, name, image
from public.products
where image like '%v2%';
