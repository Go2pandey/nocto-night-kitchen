create table if not exists public.delivery_locations (
  id uuid primary key not null default pg_catalog.gen_random_uuid(),
  name text not null check (pg_catalog.char_length(pg_catalog.btrim(name)) between 1 and 120),
  description text check (
    description is null or pg_catalog.char_length(description) <= 1000
  ),
  is_serviceable boolean not null default true,
  is_archived boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create index if not exists delivery_locations_browse_idx
  on public.delivery_locations (is_archived, sort_order, name);

create table if not exists public.customer_profiles (
  customer_id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (
    display_name is null or pg_catalog.char_length(pg_catalog.btrim(display_name)) between 1 and 120
  ),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table if not exists public.customer_addresses (
  id uuid primary key not null default pg_catalog.gen_random_uuid(),
  customer_id uuid not null references auth.users (id) on delete cascade,
  location_id uuid not null references public.delivery_locations (id) on delete restrict,
  location_name_snapshot text not null,
  recipient_name text not null check (
    pg_catalog.char_length(pg_catalog.btrim(recipient_name)) between 1 and 120
  ),
  mobile_number text not null check (
    pg_catalog.char_length(pg_catalog.btrim(mobile_number)) between 7 and 20
  ),
  house_flat_room text not null check (
    pg_catalog.char_length(pg_catalog.btrim(house_flat_room)) between 1 and 160
  ),
  building_hostel text check (
    building_hostel is null or pg_catalog.char_length(building_hostel) <= 160
  ),
  street_road text not null check (
    pg_catalog.char_length(pg_catalog.btrim(street_road)) between 1 and 200
  ),
  landmark text check (
    landmark is null or pg_catalog.char_length(landmark) <= 200
  ),
  delivery_instructions text check (
    delivery_instructions is null or pg_catalog.char_length(delivery_instructions) <= 1000
  ),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create index if not exists customer_addresses_customer_created_idx
  on public.customer_addresses (customer_id, created_at desc);

create index if not exists customer_addresses_location_idx
  on public.customer_addresses (location_id);

create or replace function public.set_delivery_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.set_delivery_updated_at()
from public, anon, authenticated;

drop trigger if exists set_delivery_locations_updated_at
on public.delivery_locations;

create trigger set_delivery_locations_updated_at
before update on public.delivery_locations
for each row
execute function public.set_delivery_updated_at();

drop trigger if exists set_customer_profiles_updated_at
on public.customer_profiles;

create trigger set_customer_profiles_updated_at
before update on public.customer_profiles
for each row
execute function public.set_delivery_updated_at();

drop trigger if exists set_customer_addresses_updated_at
on public.customer_addresses;

create trigger set_customer_addresses_updated_at
before update on public.customer_addresses
for each row
execute function public.set_delivery_updated_at();

create or replace function public.validate_customer_address_location()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_location_name text;
begin
  if tg_op = 'UPDATE' then
    if new.location_id is not distinct from old.location_id then
      return new;
    end if;
  end if;

  select location.name
  into selected_location_name
  from public.delivery_locations as location
  where location.id = new.location_id
    and location.is_serviceable
    and not location.is_archived
  for share;

  if selected_location_name is null then
    raise exception using
      errcode = '23514',
      message = 'The selected delivery location is unavailable.';
  end if;

  new.location_name_snapshot := selected_location_name;
  return new;
end;
$$;

revoke all on function public.validate_customer_address_location()
from public, anon, authenticated;

drop trigger if exists validate_customer_address_location
on public.customer_addresses;

create trigger validate_customer_address_location
before insert or update of location_id on public.customer_addresses
for each row
execute function public.validate_customer_address_location();

alter table public.delivery_locations enable row level security;
alter table public.customer_profiles enable row level security;
alter table public.customer_addresses enable row level security;

revoke all on public.delivery_locations from public, anon, authenticated;
revoke all on public.customer_profiles from public, anon, authenticated;
revoke all on public.customer_addresses from public, anon, authenticated;

grant select (id, name, description, is_serviceable, is_archived, sort_order)
  on public.delivery_locations to anon;
grant select on public.delivery_locations to authenticated;
grant insert (name, description, is_serviceable, is_archived, sort_order)
  on public.delivery_locations to authenticated;
grant update (name, description, is_serviceable, is_archived, sort_order)
  on public.delivery_locations to authenticated;
grant delete on public.delivery_locations to authenticated;

grant select, delete on public.customer_profiles to authenticated;
grant insert (customer_id, display_name)
  on public.customer_profiles to authenticated;
grant update (display_name)
  on public.customer_profiles to authenticated;

grant select, delete on public.customer_addresses to authenticated;
grant insert (
  customer_id,
  location_id,
  recipient_name,
  mobile_number,
  house_flat_room,
  building_hostel,
  street_road,
  landmark,
  delivery_instructions
) on public.customer_addresses to authenticated;
grant update (
  location_id,
  recipient_name,
  mobile_number,
  house_flat_room,
  building_hostel,
  street_road,
  landmark,
  delivery_instructions
) on public.customer_addresses to authenticated;

drop policy if exists delivery_locations_public_read
on public.delivery_locations;

create policy delivery_locations_public_read
on public.delivery_locations
for select
to anon, authenticated
using (not is_archived);

drop policy if exists delivery_locations_allowlisted_admin_read
on public.delivery_locations;

create policy delivery_locations_allowlisted_admin_read
on public.delivery_locations
for select
to authenticated
using ((select public.is_kitchen_admin()));

drop policy if exists delivery_locations_allowlisted_admin_insert
on public.delivery_locations;

create policy delivery_locations_allowlisted_admin_insert
on public.delivery_locations
for insert
to authenticated
with check ((select public.is_kitchen_admin()));

drop policy if exists delivery_locations_allowlisted_admin_update
on public.delivery_locations;

create policy delivery_locations_allowlisted_admin_update
on public.delivery_locations
for update
to authenticated
using ((select public.is_kitchen_admin()))
with check ((select public.is_kitchen_admin()));

drop policy if exists delivery_locations_allowlisted_admin_delete
on public.delivery_locations;

create policy delivery_locations_allowlisted_admin_delete
on public.delivery_locations
for delete
to authenticated
using ((select public.is_kitchen_admin()));

drop policy if exists customer_profiles_owner_read
on public.customer_profiles;

create policy customer_profiles_owner_read
on public.customer_profiles
for select
to authenticated
using (customer_id = (select auth.uid()));

drop policy if exists customer_profiles_owner_insert
on public.customer_profiles;

create policy customer_profiles_owner_insert
on public.customer_profiles
for insert
to authenticated
with check (customer_id = (select auth.uid()));

drop policy if exists customer_profiles_owner_update
on public.customer_profiles;

create policy customer_profiles_owner_update
on public.customer_profiles
for update
to authenticated
using (customer_id = (select auth.uid()))
with check (customer_id = (select auth.uid()));

drop policy if exists customer_profiles_owner_delete
on public.customer_profiles;

create policy customer_profiles_owner_delete
on public.customer_profiles
for delete
to authenticated
using (customer_id = (select auth.uid()));

drop policy if exists customer_addresses_owner_read
on public.customer_addresses;

create policy customer_addresses_owner_read
on public.customer_addresses
for select
to authenticated
using (customer_id = (select auth.uid()));

drop policy if exists customer_addresses_owner_insert
on public.customer_addresses;

create policy customer_addresses_owner_insert
on public.customer_addresses
for insert
to authenticated
with check (customer_id = (select auth.uid()));

drop policy if exists customer_addresses_owner_update
on public.customer_addresses;

create policy customer_addresses_owner_update
on public.customer_addresses
for update
to authenticated
using (customer_id = (select auth.uid()))
with check (customer_id = (select auth.uid()));

drop policy if exists customer_addresses_owner_delete
on public.customer_addresses;

create policy customer_addresses_owner_delete
on public.customer_addresses
for delete
to authenticated
using (customer_id = (select auth.uid()));

do $migration$
begin
  if exists (
    select 1
    from pg_catalog.pg_publication
    where pubname = 'supabase_realtime'
  ) and not exists (
    select 1
    from pg_catalog.pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'delivery_locations'
  ) then
    alter publication supabase_realtime
      add table public.delivery_locations;
  end if;
end;
$migration$;
