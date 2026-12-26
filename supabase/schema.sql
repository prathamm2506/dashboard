-- Create these tables in the Supabase SQL Editor.
-- RLS is intentionally disabled as requested. This makes every table accessible
-- to anyone holding the public anon key; see README.md before using real data.
create table if not exists public.customers (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null,
  primary key (owner_id, id)
);

create table if not exists public.vendors (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null,
  primary key (owner_id, id)
);

create table if not exists public.products (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null,
  primary key (owner_id, id)
);

create table if not exists public.orders (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null,
  primary key (owner_id, id)
);

create table if not exists public.leads (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null,
  primary key (owner_id, id)
);

create table if not exists public.dashboard_meta (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  primary key (owner_id, id)
);

alter table public.customers disable row level security;
alter table public.vendors disable row level security;
alter table public.products disable row level security;
alter table public.orders disable row level security;
alter table public.leads disable row level security;
alter table public.dashboard_meta disable row level security;

revoke all on public.customers, public.vendors, public.products, public.orders,
  public.leads, public.dashboard_meta from public, anon;
grant select, insert, update, delete on public.customers to authenticated;
grant select, insert, update, delete on public.vendors to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.orders to authenticated;
grant select, insert, update, delete on public.leads to authenticated;
grant select, insert, update, delete on public.dashboard_meta to authenticated;
