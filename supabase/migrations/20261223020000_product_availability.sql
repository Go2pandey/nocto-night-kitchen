create table if not exists public.product_availability (
  product_id text primary key,
  status text not null default 'available'
    check (status in ('available', 'sold_out')),
  updated_at timestamptz not null default pg_catalog.now()
);

insert into public.product_availability (product_id)
values
  ('aloo-tikki-burger'),
  ('veg-burger'),
  ('veg-kurkure'),
  ('double-aloo-tikki-burger'),
  ('paneer-burger'),
  ('paneer-kurkure'),
  ('salted-fries'),
  ('cheese-fries'),
  ('white-sauce-pasta'),
  ('red-sauce-pasta'),
  ('veg-grilled'),
  ('veg-corn'),
  ('veg-cheese'),
  ('veg-paneer'),
  ('masala-maggi'),
  ('gravy-maggi'),
  ('onion-pizza'),
  ('capsicum-pizza'),
  ('corn-pizza'),
  ('onion-paneer-pizza'),
  ('corn-cheese-pizza'),
  ('customized-combo-pizza'),
  ('cold-coffee'),
  ('oreo-shake'),
  ('kitkat-shake'),
  ('nutella'),
  ('cold-drink')
on conflict (product_id) do nothing;

create or replace function public.set_product_availability_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.set_product_availability_updated_at()
from public, anon, authenticated;

drop trigger if exists set_product_availability_updated_at
on public.product_availability;

create trigger set_product_availability_updated_at
before update on public.product_availability
for each row
execute function public.set_product_availability_updated_at();

alter table public.product_availability enable row level security;
revoke all on public.product_availability from public, anon, authenticated;
grant select on public.product_availability to anon, authenticated;
grant update (status) on public.product_availability to authenticated;

drop policy if exists product_availability_public_read
on public.product_availability;

create policy product_availability_public_read
on public.product_availability
for select
to anon, authenticated
using (true);

drop policy if exists product_availability_allowlisted_admin_update
on public.product_availability;

create policy product_availability_allowlisted_admin_update
on public.product_availability
for update
to authenticated
using ((select public.is_kitchen_admin()))
with check ((select public.is_kitchen_admin()));

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'product_availability'
  ) then
    alter publication supabase_realtime
      add table public.product_availability;
  end if;
end;
$$;
