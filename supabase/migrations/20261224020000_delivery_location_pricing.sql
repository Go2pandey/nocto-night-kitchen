alter table public.delivery_locations
  add column if not exists delivery_charge numeric(12, 2) not null default 0,
  add column if not exists minimum_order_value numeric(12, 2) not null default 0,
  add column if not exists free_delivery_threshold numeric(12, 2),
  add column if not exists delivery_charges_enabled boolean not null default false;

do $migration$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conrelid = 'public.delivery_locations'::regclass
      and conname = 'delivery_locations_delivery_charge_nonnegative'
  ) then
    alter table public.delivery_locations
      add constraint delivery_locations_delivery_charge_nonnegative
      check (delivery_charge <> 'NaN'::numeric and delivery_charge >= 0);
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conrelid = 'public.delivery_locations'::regclass
      and conname = 'delivery_locations_minimum_order_value_nonnegative'
  ) then
    alter table public.delivery_locations
      add constraint delivery_locations_minimum_order_value_nonnegative
      check (minimum_order_value <> 'NaN'::numeric and minimum_order_value >= 0);
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conrelid = 'public.delivery_locations'::regclass
      and conname = 'delivery_locations_free_delivery_threshold_nonnegative'
  ) then
    alter table public.delivery_locations
      add constraint delivery_locations_free_delivery_threshold_nonnegative
      check (
        free_delivery_threshold is null
        or (
          free_delivery_threshold <> 'NaN'::numeric
          and free_delivery_threshold >= 0
        )
      );
  end if;
end;
$migration$;

revoke select on public.delivery_locations from public, anon, authenticated;
revoke select (created_at, updated_at)
  on public.delivery_locations from public, anon, authenticated;
grant select (
  id,
  name,
  description,
  is_serviceable,
  is_archived,
  sort_order,
  delivery_charge,
  minimum_order_value,
  free_delivery_threshold,
  delivery_charges_enabled
) on public.delivery_locations to anon, authenticated;

grant insert (
  delivery_charge,
  minimum_order_value,
  free_delivery_threshold,
  delivery_charges_enabled
) on public.delivery_locations to authenticated;
grant update (
  delivery_charge,
  minimum_order_value,
  free_delivery_threshold,
  delivery_charges_enabled
) on public.delivery_locations to authenticated;

create or replace function public.get_admin_delivery_locations()
returns table (
  id uuid,
  name text,
  description text,
  is_serviceable boolean,
  is_archived boolean,
  sort_order integer,
  created_at timestamptz,
  updated_at timestamptz,
  delivery_charge numeric,
  minimum_order_value numeric,
  free_delivery_threshold numeric,
  delivery_charges_enabled boolean
)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    location.id,
    location.name,
    location.description,
    location.is_serviceable,
    location.is_archived,
    location.sort_order,
    location.created_at,
    location.updated_at,
    location.delivery_charge,
    location.minimum_order_value,
    location.free_delivery_threshold,
    location.delivery_charges_enabled
  from public.delivery_locations as location
  where (select public.is_kitchen_admin()) is true
  order by location.sort_order, location.name;
$function$;

revoke all on function public.get_admin_delivery_locations()
  from public, anon, authenticated;
grant execute on function public.get_admin_delivery_locations() to authenticated;
