create table if not exists public.kitchen_availability (
  id boolean primary key not null default true check (id),
  status text not null default 'OFFLINE' check (status in ('LIVE', 'OFFLINE')),
  updated_at timestamptz not null default pg_catalog.now()
);

insert into public.kitchen_availability (id, status)
values (true, 'OFFLINE')
on conflict (id) do nothing;

create or replace function public.set_kitchen_availability_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists set_kitchen_availability_updated_at
on public.kitchen_availability;

create trigger set_kitchen_availability_updated_at
before update on public.kitchen_availability
for each row
execute function public.set_kitchen_availability_updated_at();

alter table public.kitchen_availability enable row level security;

revoke all on public.kitchen_availability from anon, authenticated;
grant select on public.kitchen_availability to anon, authenticated;
grant update (status) on public.kitchen_availability to authenticated;

drop policy if exists kitchen_availability_read
on public.kitchen_availability;

create policy kitchen_availability_read
on public.kitchen_availability
for select
to anon, authenticated
using (true);

drop policy if exists kitchen_availability_admin_update
on public.kitchen_availability;

create policy kitchen_availability_admin_update
on public.kitchen_availability
for update
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'kitchen_availability'
  ) then
    alter publication supabase_realtime
      add table public.kitchen_availability;
  end if;
end;
$$;
