create table if not exists public.kitchen_settings (
  id boolean primary key not null default true check (id),
  is_live boolean not null default false,
  closure_message text check (
    closure_message is null or pg_catalog.char_length(closure_message) <= 500
  ),
  updated_at timestamptz not null default pg_catalog.now()
);

do $migration$
begin
  if to_regclass('public.kitchen_availability') is not null then
    execute $copy_legacy$
      insert into public.kitchen_settings (id, is_live, closure_message, updated_at)
      select true, status = 'LIVE', null, updated_at
      from public.kitchen_availability
      where id = true
      on conflict (id) do nothing
    $copy_legacy$;
    execute 'drop table public.kitchen_availability';
  end if;
end;
$migration$;

insert into public.kitchen_settings (id, is_live, closure_message)
values (true, false, null)
on conflict (id) do nothing;

drop function if exists public.set_kitchen_availability_updated_at();

create or replace function public.set_kitchen_settings_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.set_kitchen_settings_updated_at() from public, anon, authenticated;

drop trigger if exists set_kitchen_settings_updated_at
on public.kitchen_settings;

create trigger set_kitchen_settings_updated_at
before update on public.kitchen_settings
for each row
execute function public.set_kitchen_settings_updated_at();

create table if not exists public.kitchen_admin_allowlist (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default pg_catalog.now()
);

alter table public.kitchen_admin_allowlist enable row level security;
revoke all on public.kitchen_admin_allowlist from public, anon, authenticated;

create or replace function public.is_kitchen_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.kitchen_admin_allowlist as allowlist
    where allowlist.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_kitchen_admin() from public, anon, authenticated;
grant execute on function public.is_kitchen_admin() to authenticated;

alter table public.kitchen_settings enable row level security;
revoke all on public.kitchen_settings from public, anon, authenticated;
grant select on public.kitchen_settings to anon, authenticated;
grant update (is_live, closure_message) on public.kitchen_settings to authenticated;

drop policy if exists kitchen_settings_public_read
on public.kitchen_settings;

create policy kitchen_settings_public_read
on public.kitchen_settings
for select
to anon, authenticated
using (true);

drop policy if exists kitchen_settings_allowlisted_admin_update
on public.kitchen_settings;

create policy kitchen_settings_allowlisted_admin_update
on public.kitchen_settings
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
      and tablename = 'kitchen_settings'
  ) then
    alter publication supabase_realtime
      add table public.kitchen_settings;
  end if;
end;
$$;
