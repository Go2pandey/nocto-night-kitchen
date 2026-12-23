create table if not exists public.menu_categories (
  id text primary key,
  name text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default pg_catalog.now()
);

insert into public.menu_categories (id, name, sort_order)
values
  ('burgers', 'Burgers', 1),
  ('fries', 'Fries', 2),
  ('pasta', 'Pasta', 3),
  ('sandwich', 'Sandwich', 4),
  ('maggi', 'Maggi', 5),
  ('pizza', 'Pizza', 6),
  ('drinks', 'Drinks', 7)
on conflict (id) do nothing;

create table if not exists public.products (
  id text primary key,
  name text not null check (pg_catalog.char_length(pg_catalog.btrim(name)) > 0),
  description text not null,
  price_inr numeric(10, 2),
  price_label text,
  category_id text not null references public.menu_categories (id) on delete restrict,
  image_url text,
  image_storage_path text,
  image_alt text not null default '',
  image_fit text not null default 'cover' check (image_fit in ('cover', 'contain')),
  is_vegetarian boolean not null default true check (is_vegetarian),
  contains_egg boolean not null default false check (not contains_egg),
  is_published boolean not null default false,
  is_archived boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint products_price_label_check check (
    (price_inr is not null and price_inr >= 0 and price_label is null)
    or (
      id = 'cold-drink'
      and price_inr is null
      and price_label = 'MRP'
    )
  ),
  constraint products_published_image_check check (
    not is_published or (
      nullif(pg_catalog.btrim(image_url), '') is not null
      and pg_catalog.char_length(pg_catalog.btrim(image_alt)) > 0
    )
  )
);

create table if not exists public.product_addons (
  product_id text not null references public.products (id) on delete restrict,
  addon_id text not null,
  name text not null check (pg_catalog.char_length(pg_catalog.btrim(name)) > 0),
  price_inr numeric(10, 2) not null check (price_inr >= 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  primary key (product_id, addon_id)
);

create table if not exists public.menu_catalog_state (
  id boolean primary key not null default true check (id),
  updated_at timestamptz not null default pg_catalog.now()
);

insert into public.menu_catalog_state (id)
values (true)
on conflict (id) do nothing;

insert into public.products (
  id, name, description, price_inr, price_label, category_id,
  image_url, image_alt, image_fit, is_vegetarian, contains_egg, is_published, sort_order
)
values
  ('aloo-tikki-burger', 'Aloo Tikki Burger', 'A golden aloo tikki in a soft toasted bun.', 59, null, 'burgers', '/images/menu/aloo-tikki-burger.jpg', 'Golden potato and vegetable tikki patty with fresh tomato and cucumber.', 'cover', true, false, true, 1),
  ('veg-burger', 'Veg Burger', 'A classic veggie patty with crisp fresh toppings.', 69, null, 'burgers', '/images/menu/veg-burger.jpg', 'Vegetarian burger with a crisp vegetable patty, lettuce, and cheese.', 'cover', true, false, true, 2),
  ('veg-kurkure', 'Veg Kurkure', 'A crunchy veggie patty with a satisfying bite.', 79, null, 'burgers', '/images/menu/photo-coming-soon.svg', 'NOCTO photo placeholder for Veg Kurkure; an accurate vegetarian product photo is not available yet.', 'cover', true, false, true, 3),
  ('double-aloo-tikki-burger', 'Double Aloo Tikki Burger', 'Two golden aloo tikkis, stacked for bigger cravings.', 89, null, 'burgers', '/images/menu/photo-coming-soon.svg', 'NOCTO photo placeholder for Double Aloo Tikki Burger; an accurate vegetarian product photo is not available yet.', 'cover', true, false, true, 4),
  ('paneer-burger', 'Paneer Burger', 'A satisfying paneer burger with fresh toppings.', 109, null, 'burgers', '/images/menu/paneer-burger.jpg', 'Paneer burger topped with fresh vegetables.', 'cover', true, false, true, 5),
  ('paneer-kurkure', 'Paneer Kurkure', 'Crispy paneer with a fresh, crunchy finish.', 119, null, 'burgers', '/images/menu/photo-coming-soon.svg', 'NOCTO photo placeholder for Paneer Kurkure; an accurate vegetarian product photo is not available yet.', 'cover', true, false, true, 6),
  ('salted-fries', 'Salted Fries', 'Golden-cut fries with a simple salt finish.', 69, null, 'fries', '/images/menu/salted-fries.jpg', 'Golden french fries seasoned with salt.', 'cover', true, false, true, 1),
  ('cheese-fries', 'Cheese Fries', 'Crispy fries topped with rich cheese.', 89, null, 'fries', '/images/menu/cheese-fries.jpg', 'Golden fries topped with grated cheese.', 'cover', true, false, true, 2),
  ('white-sauce-pasta', 'White Sauce Pasta', 'Comforting pasta in a creamy white sauce.', 109, null, 'pasta', '/images/menu/white-sauce-pasta.jpg', 'Creamy pasta in white sauce with herbs.', 'cover', true, false, true, 1),
  ('red-sauce-pasta', 'Red Sauce Pasta', 'Pasta tossed in a rich tomato red sauce.', 109, null, 'pasta', '/images/menu/red-sauce-pasta.jpg', 'Pasta tossed in a rich tomato red sauce.', 'cover', true, false, true, 2),
  ('veg-grilled', 'Veg Grilled', 'A warm, crisp grilled vegetable sandwich.', 89, null, 'sandwich', '/images/menu/veg-grilled-sandwich.jpg', 'Grilled vegetable sandwich with fresh lettuce and tomato.', 'cover', true, false, true, 1),
  ('veg-corn', 'Veg Corn', 'Sweet corn in a toasted vegetarian sandwich.', 99, null, 'sandwich', '/images/menu/veg-corn-sandwich.jpg', 'Grilled vegetable sandwich with visible sweet corn.', 'cover', true, false, true, 2),
  ('veg-cheese', 'Veg Cheese', 'Grilled vegetables with a generous cheesy finish.', 109, null, 'sandwich', '/images/menu/veg-cheese-sandwich.jpg', 'Grilled cheese sandwich with fresh vegetables.', 'cover', true, false, true, 3),
  ('veg-paneer', 'Veg Paneer', 'A hearty paneer and vegetable sandwich.', 129, null, 'sandwich', '/images/menu/veg-paneer-sandwich.jpg', 'Grilled paneer and vegetable sandwich.', 'cover', true, false, true, 4),
  ('masala-maggi', 'Masala Maggi', 'A comforting bowl of masala noodles.', 59, null, 'maggi', '/images/menu/masala-maggi.jpg', 'Indian-style masala noodles tossed with vegetables.', 'cover', true, false, true, 1),
  ('gravy-maggi', 'Gravy Maggi', 'Noodles served with a warm, savoury gravy.', 59, null, 'maggi', '/images/menu/gravy-maggi.jpg', 'Saucy noodles with vegetables, representing gravy-style Maggi.', 'cover', true, false, true, 2),
  ('onion-pizza', 'Onion Pizza', 'A crisp pizza topped with onion.', 79, null, 'pizza', '/images/menu/onion-pizza.jpg', 'Cheese pizza topped with onion slices.', 'cover', true, false, true, 1),
  ('capsicum-pizza', 'Capsicum Pizza', 'A crisp pizza topped with green capsicum.', 79, null, 'pizza', '/images/menu/capsicum-pizza.jpg', 'Vegetarian pizza topped with green and red bell peppers.', 'cover', true, false, true, 2),
  ('corn-pizza', 'Corn Pizza', 'Sweet corn on a crisp, cheesy pizza base.', 89, null, 'pizza', '/images/menu/corn-pizza.jpg', 'Sweet corn pizza with melted cheese.', 'cover', true, false, true, 3),
  ('onion-paneer-pizza', 'Onion & Paneer', 'Onion and paneer on a freshly baked pizza.', 99, null, 'pizza', '/images/menu/onion-paneer-pizza.jpg', 'Pizza topped with paneer cubes, onion, and green pepper.', 'cover', true, false, true, 4),
  ('corn-cheese-pizza', 'Corn & Cheese', 'A cheesy pizza with sweet corn in every bite.', 99, null, 'pizza', '/images/menu/corn-cheese-pizza.jpg', 'Pizza topped with sweet corn and cheese.', 'cover', true, false, true, 5),
  ('customized-combo-pizza', 'Customized Combo', 'A combination of vegetarian pizza toppings.', 119, null, 'pizza', '/images/menu/photo-coming-soon.svg', 'NOCTO photo placeholder for Customized Combo Pizza; an accurate vegetarian product photo is not available yet.', 'cover', true, false, true, 6),
  ('cold-coffee', 'Cold Coffee', 'A chilled coffee to go with your late-night bite.', 69, null, 'drinks', '/images/menu/cold-coffee.jpg', 'Iced cold coffee with milk served in a clear glass.', 'contain', true, false, true, 1),
  ('oreo-shake', 'Oreo Shake', 'A cool, creamy cookie shake.', 99, null, 'drinks', '/images/menu/oreo-shake.jpg', 'Oreo-style milkshake topped with an Oreo cookie.', 'contain', true, false, true, 2),
  ('kitkat-shake', 'KitKat Shake', 'A rich chocolate shake with a crunchy finish.', 109, null, 'drinks', '/images/menu/photo-coming-soon.svg', 'NOCTO photo placeholder for KitKat Shake; an accurate vegetarian product photo is not available yet.', 'cover', true, false, true, 3),
  ('nutella', 'Nutella', 'A thick, chocolate-hazelnut treat.', 129, null, 'drinks', '/images/menu/nutella-shake.jpg', 'Chocolate hazelnut milkshake topped with cream and chocolate shavings.', 'cover', true, false, true, 4),
  ('cold-drink', 'Cold Drink', 'Price to be confirmed before ordering.', null, 'MRP', 'drinks', '/images/menu/cold-drink.jpg', 'Unbranded glass bottles of chilled soft drinks.', 'cover', true, false, true, 5)
on conflict (id) do nothing;

insert into public.product_addons (product_id, addon_id, name, price_inr, sort_order)
values
  ('aloo-tikki-burger', 'cheese-slice', 'Cheese Slice', 20, 1),
  ('veg-burger', 'cheese-slice', 'Cheese Slice', 20, 1),
  ('veg-kurkure', 'cheese-slice', 'Cheese Slice', 20, 1),
  ('double-aloo-tikki-burger', 'cheese-slice', 'Cheese Slice', 20, 1),
  ('paneer-burger', 'cheese-slice', 'Cheese Slice', 20, 1),
  ('paneer-kurkure', 'cheese-slice', 'Cheese Slice', 20, 1),
  ('veg-grilled', 'amul-butter', 'Amul Butter', 20, 1),
  ('veg-corn', 'amul-butter', 'Amul Butter', 20, 1),
  ('veg-cheese', 'amul-butter', 'Amul Butter', 20, 1),
  ('veg-paneer', 'amul-butter', 'Amul Butter', 20, 1),
  ('onion-pizza', 'extra-cheese', 'Extra Cheese', 30, 1),
  ('capsicum-pizza', 'extra-cheese', 'Extra Cheese', 30, 1),
  ('corn-pizza', 'extra-cheese', 'Extra Cheese', 30, 1),
  ('onion-paneer-pizza', 'extra-cheese', 'Extra Cheese', 30, 1),
  ('corn-cheese-pizza', 'extra-cheese', 'Extra Cheese', 30, 1),
  ('customized-combo-pizza', 'extra-cheese', 'Extra Cheese', 30, 1)
on conflict (product_id, addon_id) do nothing;

create or replace function public.set_menu_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.set_menu_updated_at() from public, anon, authenticated;

drop trigger if exists set_products_updated_at on public.products;
create trigger set_products_updated_at
before update on public.products
for each row
execute function public.set_menu_updated_at();

drop trigger if exists set_product_addons_updated_at on public.product_addons;
create trigger set_product_addons_updated_at
before update on public.product_addons
for each row
execute function public.set_menu_updated_at();

drop trigger if exists set_product_availability_updated_at
on public.product_availability;
create trigger set_product_availability_updated_at
before update on public.product_availability
for each row
execute function public.set_menu_updated_at();

create or replace function public.touch_menu_catalog_state()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.menu_catalog_state
  set updated_at = pg_catalog.now()
  where id = true;
  return null;
end;
$$;

revoke all on function public.touch_menu_catalog_state()
from public, anon, authenticated;

drop trigger if exists menu_categories_catalog_change on public.menu_categories;
create trigger menu_categories_catalog_change
after insert or update or delete on public.menu_categories
for each statement
execute function public.touch_menu_catalog_state();

drop trigger if exists products_catalog_change on public.products;
create trigger products_catalog_change
after insert or update or delete on public.products
for each statement
execute function public.touch_menu_catalog_state();

drop trigger if exists product_addons_catalog_change on public.product_addons;
create trigger product_addons_catalog_change
after insert or update or delete on public.product_addons
for each statement
execute function public.touch_menu_catalog_state();

drop trigger if exists product_availability_catalog_change
on public.product_availability;
create trigger product_availability_catalog_change
after insert or update or delete on public.product_availability
for each statement
execute function public.touch_menu_catalog_state();

create or replace function public.create_product_availability_row()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.product_availability (product_id, status)
  values (new.id, 'available')
  on conflict (product_id) do nothing;
  return new;
end;
$$;

revoke all on function public.create_product_availability_row()
from public, anon, authenticated;

drop trigger if exists create_product_availability_after_insert
on public.products;

create trigger create_product_availability_after_insert
after insert on public.products
for each row
execute function public.create_product_availability_row();

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'product_availability_product_id_fkey'
      and conrelid = 'public.product_availability'::regclass
  ) then
    alter table public.product_availability
      add constraint product_availability_product_id_fkey
      foreign key (product_id)
      references public.products (id)
      on delete restrict
      not valid;
  end if;
end;
$$;

insert into public.product_availability (product_id, status)
select id, 'available'
from public.products
on conflict (product_id) do nothing;

alter table public.product_availability
  validate constraint product_availability_product_id_fkey;

create or replace function public.save_menu_product(p_product jsonb, p_addons jsonb)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_product_id text;
  v_price numeric(10, 2);
  v_price_label text;
  v_is_published boolean;
begin
  if (select public.is_kitchen_admin()) is not true then
    raise exception using errcode = '42501', message = 'Kitchen admin access is required.';
  end if;

  if pg_catalog.jsonb_typeof(p_product) is distinct from 'object'
    or pg_catalog.jsonb_typeof(p_addons) is distinct from 'array' then
    raise exception using errcode = '22023', message = 'Invalid product or add-on data.';
  end if;

  v_product_id := coalesce(
    nullif(pg_catalog.btrim(p_product ->> 'id'), ''),
    pg_catalog.gen_random_uuid()::text
  );
  v_price := nullif(p_product ->> 'price_inr', '')::numeric;
  v_price_label := nullif(pg_catalog.btrim(p_product ->> 'price_label'), '');
  v_is_published := coalesce((p_product ->> 'is_published')::boolean, false);

  if nullif(pg_catalog.btrim(p_product ->> 'name'), '') is null
    or nullif(pg_catalog.btrim(p_product ->> 'description'), '') is null then
    raise exception using errcode = '22023', message = 'Product name and description are required.';
  end if;

  if v_price is null and not (v_product_id = 'cold-drink' and v_price_label = 'MRP') then
    raise exception using errcode = '22023', message = 'Enter a numeric INR price. Only Cold Drink may remain MRP-only.';
  end if;

  if v_is_published and (
    nullif(pg_catalog.btrim(p_product ->> 'image_url'), '') is null
    or nullif(pg_catalog.btrim(p_product ->> 'image_alt'), '') is null
  ) then
    raise exception using errcode = '22023', message = 'Published products need a food image and descriptive alt text.';
  end if;

  insert into public.products (
    id, name, description, price_inr, price_label, category_id,
    image_url, image_storage_path, image_alt, image_fit, is_published
  )
  values (
    v_product_id,
    pg_catalog.btrim(p_product ->> 'name'),
    pg_catalog.btrim(p_product ->> 'description'),
    v_price,
    v_price_label,
    p_product ->> 'category_id',
    nullif(pg_catalog.btrim(p_product ->> 'image_url'), ''),
    nullif(pg_catalog.btrim(p_product ->> 'image_storage_path'), ''),
    coalesce(pg_catalog.btrim(p_product ->> 'image_alt'), ''),
    coalesce(nullif(p_product ->> 'image_fit', ''), 'cover'),
    v_is_published
  )
  on conflict (id) do update
  set name = excluded.name,
      description = excluded.description,
      price_inr = excluded.price_inr,
      price_label = excluded.price_label,
      category_id = excluded.category_id,
      image_url = excluded.image_url,
      image_storage_path = excluded.image_storage_path,
      image_alt = excluded.image_alt,
      image_fit = excluded.image_fit,
      is_published = excluded.is_published
  returning id into v_product_id;

  update public.product_addons
  set is_active = false
  where product_id = v_product_id;

  insert into public.product_addons (
    product_id, addon_id, name, price_inr, sort_order, is_active
  )
  select
    v_product_id,
    addon.addon_id,
    pg_catalog.btrim(addon.name),
    addon.price_inr,
    addon.sort_order,
    true
  from pg_catalog.jsonb_to_recordset(p_addons) as addon(
    addon_id text,
    name text,
    price_inr numeric(10, 2),
    sort_order integer
  )
  on conflict (product_id, addon_id) do update
  set name = excluded.name,
      price_inr = excluded.price_inr,
      sort_order = excluded.sort_order,
      is_active = true;

  return v_product_id;
end;
$$;

revoke all on function public.save_menu_product(jsonb, jsonb)
from public, anon, authenticated;
grant execute on function public.save_menu_product(jsonb, jsonb) to authenticated;

alter table public.menu_categories enable row level security;
alter table public.products enable row level security;
alter table public.product_addons enable row level security;
alter table public.menu_catalog_state enable row level security;

revoke all on public.menu_categories from public, anon, authenticated;
revoke all on public.products from public, anon, authenticated;
revoke all on public.product_addons from public, anon, authenticated;
revoke all on public.menu_catalog_state from public, anon, authenticated;

grant select on public.menu_categories to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update on public.products to authenticated;
grant select on public.product_addons to anon, authenticated;
grant insert, update on public.product_addons to authenticated;
grant select on public.menu_catalog_state to anon, authenticated;

drop policy if exists menu_catalog_state_public_read on public.menu_catalog_state;
create policy menu_catalog_state_public_read
on public.menu_catalog_state
for select to anon, authenticated
using (true);

drop policy if exists menu_categories_public_read on public.menu_categories;
create policy menu_categories_public_read
on public.menu_categories
for select to anon, authenticated
using (is_active);

drop policy if exists menu_categories_allowlisted_admin_read on public.menu_categories;
create policy menu_categories_allowlisted_admin_read
on public.menu_categories
for select to authenticated
using ((select public.is_kitchen_admin()));

drop policy if exists products_public_read on public.products;
create policy products_public_read
on public.products
for select to anon, authenticated
using (is_published and not is_archived and image_url is not null);

drop policy if exists products_allowlisted_admin_read on public.products;
create policy products_allowlisted_admin_read
on public.products
for select to authenticated
using ((select public.is_kitchen_admin()));

drop policy if exists products_allowlisted_admin_insert on public.products;
create policy products_allowlisted_admin_insert
on public.products
for insert to authenticated
with check ((select public.is_kitchen_admin()));

drop policy if exists products_allowlisted_admin_update on public.products;
create policy products_allowlisted_admin_update
on public.products
for update to authenticated
using ((select public.is_kitchen_admin()))
with check ((select public.is_kitchen_admin()));

drop policy if exists product_addons_public_read on public.product_addons;
create policy product_addons_public_read
on public.product_addons
for select to anon, authenticated
using (
  is_active
  and exists (
    select 1
    from public.products as product
    where product.id = product_addons.product_id
      and product.is_published
      and not product.is_archived
      and product.image_url is not null
  )
);

drop policy if exists product_addons_allowlisted_admin_read on public.product_addons;
create policy product_addons_allowlisted_admin_read
on public.product_addons
for select to authenticated
using ((select public.is_kitchen_admin()));

drop policy if exists product_addons_allowlisted_admin_insert on public.product_addons;
create policy product_addons_allowlisted_admin_insert
on public.product_addons
for insert to authenticated
with check ((select public.is_kitchen_admin()));

drop policy if exists product_addons_allowlisted_admin_update on public.product_addons;
create policy product_addons_allowlisted_admin_update
on public.product_addons
for update to authenticated
using ((select public.is_kitchen_admin()))
with check ((select public.is_kitchen_admin()));

drop policy if exists product_availability_public_read
on public.product_availability;

create policy product_availability_public_read
on public.product_availability
for select to anon, authenticated
using (
  exists (
    select 1
    from public.products as product
    where product.id = product_availability.product_id
      and product.is_published
      and not product.is_archived
      and product.image_url is not null
  )
);

drop policy if exists product_availability_allowlisted_admin_read
on public.product_availability;

create policy product_availability_allowlisted_admin_read
on public.product_availability
for select to authenticated
using ((select public.is_kitchen_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'nocto-menu-images',
  'nocto-menu-images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists nocto_menu_images_public_read on storage.objects;
create policy nocto_menu_images_public_read
on storage.objects
for select to public
using (bucket_id = 'nocto-menu-images');

drop policy if exists nocto_menu_images_admin_insert on storage.objects;
create policy nocto_menu_images_admin_insert
on storage.objects
for insert to authenticated
with check (
  bucket_id = 'nocto-menu-images'
  and (select public.is_kitchen_admin())
);

drop policy if exists nocto_menu_images_admin_update on storage.objects;
create policy nocto_menu_images_admin_update
on storage.objects
for update to authenticated
using (
  bucket_id = 'nocto-menu-images'
  and (select public.is_kitchen_admin())
)
with check (
  bucket_id = 'nocto-menu-images'
  and (select public.is_kitchen_admin())
);

drop policy if exists nocto_menu_images_admin_delete on storage.objects;
create policy nocto_menu_images_admin_delete
on storage.objects
for delete to authenticated
using (
  bucket_id = 'nocto-menu-images'
  and (select public.is_kitchen_admin())
);

drop policy if exists nocto_menu_images_anon_insert_guard on storage.objects;
create policy nocto_menu_images_anon_insert_guard
on storage.objects
as restrictive
for insert to anon
with check (bucket_id <> 'nocto-menu-images');

drop policy if exists nocto_menu_images_anon_update_guard on storage.objects;
create policy nocto_menu_images_anon_update_guard
on storage.objects
as restrictive
for update to anon
using (bucket_id <> 'nocto-menu-images')
with check (bucket_id <> 'nocto-menu-images');

drop policy if exists nocto_menu_images_anon_delete_guard on storage.objects;
create policy nocto_menu_images_anon_delete_guard
on storage.objects
as restrictive
for delete to anon
using (bucket_id <> 'nocto-menu-images');

drop policy if exists nocto_menu_images_authenticated_insert_guard on storage.objects;
create policy nocto_menu_images_authenticated_insert_guard
on storage.objects
as restrictive
for insert to authenticated
with check (
  bucket_id <> 'nocto-menu-images'
  or (select public.is_kitchen_admin())
);

drop policy if exists nocto_menu_images_authenticated_update_guard on storage.objects;
create policy nocto_menu_images_authenticated_update_guard
on storage.objects
as restrictive
for update to authenticated
using (
  bucket_id <> 'nocto-menu-images'
  or (select public.is_kitchen_admin())
)
with check (
  bucket_id <> 'nocto-menu-images'
  or (select public.is_kitchen_admin())
);

drop policy if exists nocto_menu_images_authenticated_delete_guard on storage.objects;
create policy nocto_menu_images_authenticated_delete_guard
on storage.objects
as restrictive
for delete to authenticated
using (
  bucket_id <> 'nocto-menu-images'
  or (select public.is_kitchen_admin())
);

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'menu_catalog_state'
  ) then
    alter publication supabase_realtime add table public.menu_catalog_state;
  end if;
end;
$$;
