alter table public.products
  drop constraint if exists products_published_image_check;

alter table public.products
  add constraint products_published_image_check
  check (
    not is_published
    or image_url is null
    or (
      nullif(pg_catalog.btrim(image_url), '') is not null
      and pg_catalog.char_length(pg_catalog.btrim(image_alt)) > 0
    )
  ) not valid;

alter table public.products
  validate constraint products_published_image_check;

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

  if v_is_published
    and nullif(pg_catalog.btrim(p_product ->> 'image_url'), '') is not null
    and nullif(pg_catalog.btrim(p_product ->> 'image_alt'), '') is null then
    raise exception using errcode = '22023', message = 'Products with an image need descriptive alt text.';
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

drop policy if exists products_public_read on public.products;
create policy products_public_read
on public.products
for select to anon, authenticated
using (is_published and not is_archived);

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
  )
);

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
  )
);
