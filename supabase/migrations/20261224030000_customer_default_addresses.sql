alter table public.customer_addresses
  add column if not exists is_default boolean not null default false;

with customers_without_default as (
  select distinct address.customer_id
  from public.customer_addresses as address
  where not exists (
    select 1
    from public.customer_addresses as default_address
    where default_address.customer_id = address.customer_id
      and default_address.is_default
  )
),
ranked_addresses as (
  select
    address.id,
    pg_catalog.row_number() over (
      partition by address.customer_id
      order by address.created_at desc, address.id desc
    ) as address_rank
  from public.customer_addresses as address
  join customers_without_default as customer
    on customer.customer_id = address.customer_id
)
update public.customer_addresses as address
set is_default = true
from ranked_addresses as ranked
where ranked.id = address.id
  and ranked.address_rank = 1;

create unique index if not exists customer_addresses_one_default_per_customer_idx
  on public.customer_addresses (customer_id)
  where is_default;

create or replace function public.maintain_customer_address_default()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  address_customer_id uuid;
begin
  if tg_op = 'DELETE' then
    address_customer_id := old.customer_id;
  else
    address_customer_id := new.customer_id;
  end if;

  if tg_op = 'UPDATE' and new.customer_id is distinct from old.customer_id then
    raise exception using
      errcode = '23514',
      message = 'Address ownership cannot be changed.';
  end if;

  perform 1
  from auth.users as auth_user
  where auth_user.id = address_customer_id
  for update;

  if not found then
    if tg_op = 'DELETE' then
      return old;
    end if;
    raise exception using
      errcode = '23503',
      message = 'The customer account does not exist.';
  end if;

  if pg_catalog.pg_trigger_depth() > 1 then
    if tg_op = 'DELETE' then
      return old;
    end if;
    return new;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;

  if tg_op = 'INSERT' then
    if new.is_default or not exists (
      select 1
      from public.customer_addresses as existing_address
      where existing_address.customer_id = address_customer_id
        and existing_address.is_default
    ) then
      update public.customer_addresses as existing_address
      set is_default = false
      where existing_address.customer_id = address_customer_id
        and existing_address.is_default;
      new.is_default := true;
    end if;
  elsif new.is_default then
    update public.customer_addresses as existing_address
    set is_default = false
    where existing_address.customer_id = address_customer_id
      and existing_address.id <> new.id
      and existing_address.is_default;
  end if;

  return new;
end;
$function$;

revoke all on function public.maintain_customer_address_default()
  from public, anon, authenticated;

create or replace function public.ensure_customer_default_address()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  affected_customer_id uuid;
  preferred_address_id uuid;
  replacement_address_id uuid;
begin
  if pg_catalog.pg_trigger_depth() > 1 then
    if tg_op = 'DELETE' then
      return old;
    end if;
    return new;
  end if;

  if tg_op = 'DELETE' then
    if not old.is_default then
      return old;
    end if;
    affected_customer_id := old.customer_id;
    preferred_address_id := old.id;
  else
    if not old.is_default or new.is_default then
      return new;
    end if;
    affected_customer_id := old.customer_id;
    preferred_address_id := new.id;
  end if;

  if not exists (
    select 1
    from auth.users as auth_user
    where auth_user.id = affected_customer_id
  ) then
    if tg_op = 'DELETE' then
      return old;
    end if;
    return new;
  end if;

  if exists (
    select 1
    from public.customer_addresses as existing_address
    where existing_address.customer_id = affected_customer_id
      and existing_address.is_default
  ) then
    if tg_op = 'DELETE' then
      return old;
    end if;
    return new;
  end if;

  select address.id
  into replacement_address_id
  from public.customer_addresses as address
  where address.customer_id = affected_customer_id
    and address.id <> preferred_address_id
  order by address.created_at desc, address.id desc
  limit 1
  for update;

  if replacement_address_id is null and tg_op = 'UPDATE' then
    replacement_address_id := preferred_address_id;
  end if;

  if replacement_address_id is not null then
    update public.customer_addresses as replacement
    set is_default = true
    where replacement.id = replacement_address_id;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$function$;

revoke all on function public.ensure_customer_default_address()
  from public, anon, authenticated;

drop trigger if exists maintain_customer_address_default
on public.customer_addresses;

create trigger maintain_customer_address_default
before insert or update or delete on public.customer_addresses
for each row
execute function public.maintain_customer_address_default();

drop trigger if exists ensure_customer_default_address
on public.customer_addresses;

create trigger ensure_customer_default_address
after update or delete on public.customer_addresses
for each row
execute function public.ensure_customer_default_address();

grant insert (is_default)
  on public.customer_addresses to authenticated;
grant update (is_default)
  on public.customer_addresses to authenticated;
