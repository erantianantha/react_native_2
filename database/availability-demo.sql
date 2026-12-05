-- =====================================================================
-- CampusStore — Assignment 8: is_available demo (development project only)
-- Run step A, re-send the Postman "GET all products" request (the product
-- disappears), then run step B to restore it.
-- =====================================================================

-- A. Temporarily hide one product from public reads
update public.products
set is_available = false
where name = 'Cork Pin-up Board'
  and category_id = (select id from public.category where name = 'Hostel Room Essentials')
returning id, name, is_available;

-- B. Restore it
update public.products
set is_available = true
where name = 'Cork Pin-up Board'
  and category_id = (select id from public.category where name = 'Hostel Room Essentials')
returning id, name, is_available;
