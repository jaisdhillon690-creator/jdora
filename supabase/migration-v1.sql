-- JDORA v1 migration — replaces the old empty businesses/products tables
-- (both verified empty, 0 rows, on 2026-12-12) with the JDORA schema.
-- Run once in Supabase > SQL Editor for project ucuoutfzhzlihsqwoclk.

begin;

drop table if exists public.order_items cascade;
drop table if exists public.cart_items cascade;
drop table if exists public.saved_items cascade;
drop table if exists public.follows cascade;
drop table if exists public.orders cascade;
drop table if exists public.products cascade;
drop table if exists public.collections cascade;
drop table if exists public.stores cascade;
drop table if exists public.businesses cascade;

create table public.stores (
  id text primary key,
  owner_id uuid references auth.users(id) on delete set null,
  name text not null check (char_length(name) <= 60),
  tagline text check (char_length(tagline) <= 140),
  niche text,
  owner_name text,
  template_key text not null default 'boutique',
  created_at timestamptz not null default now()
);

create table public.collections (
  id text primary key,
  store_id text not null references public.stores(id) on delete cascade,
  name text not null check (char_length(name) <= 60),
  position int not null default 0
);

create table public.products (
  id text primary key,
  store_id text not null references public.stores(id) on delete cascade,
  collection_id text references public.collections(id) on delete set null,
  name text not null check (char_length(name) <= 120),
  description text check (char_length(description) <= 600),
  price_cents int not null check (price_cents >= 0),
  cost_cents int,
  stock int not null default 0,
  image_url text,
  status text not null default 'published' check (status in ('draft','published')),
  tile int not null default 0,
  created_at timestamptz not null default now()
);

create table public.orders (
  id text primary key,
  store_id text not null references public.stores(id) on delete cascade,
  customer_id uuid references auth.users(id) on delete set null,
  customer_name text check (char_length(customer_name) <= 80),
  total_cents int not null default 0,
  status text not null default 'new' check (status in ('new','paid','shipped','delivered','cancelled')),
  created_at timestamptz not null default now()
);

create table public.order_items (
  id text primary key,
  order_id text not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id),
  quantity int not null default 1 check (quantity > 0),
  price_cents int not null check (price_cents >= 0)
);

create table public.cart_items (
  id text primary key,
  shopper_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  quantity int not null default 1 check (quantity > 0),
  unique (shopper_id, product_id)
);

create table public.follows (
  shopper_id uuid not null references auth.users(id) on delete cascade,
  store_id text not null references public.stores(id) on delete cascade,
  primary key (shopper_id, store_id)
);

create table public.saved_items (
  shopper_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  primary key (shopper_id, product_id)
);

create index idx_products_store on public.products(store_id);
create index idx_collections_store on public.collections(store_id);
create index idx_orders_store on public.orders(store_id);
create index idx_stores_owner on public.stores(owner_id);

alter table public.stores enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.cart_items enable row level security;
alter table public.follows enable row level security;
alter table public.saved_items enable row level security;

-- Stores: anyone can browse; owners manage their own.
create policy "stores public read" on public.stores for select using (true);
create policy "stores owner insert" on public.stores for insert to authenticated with check (owner_id = auth.uid());
create policy "stores owner update" on public.stores for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "stores owner delete" on public.stores for delete to authenticated using (owner_id = auth.uid());

-- Collections: anyone can browse; store owners manage.
create policy "collections public read" on public.collections for select using (true);
create policy "collections owner write" on public.collections for all to authenticated
  using (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));

-- Products: published products are public; owners see and manage all of theirs.
create policy "products public read" on public.products for select
  using (status = 'published' or exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));
create policy "products owner insert" on public.products for insert to authenticated
  with check (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));
create policy "products owner update" on public.products for update to authenticated
  using (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));
create policy "products owner delete" on public.products for delete to authenticated
  using (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));

-- Orders: signed-in customers create their own; store owners and the customer can read.
create policy "orders customer insert" on public.orders for insert to authenticated with check (customer_id = auth.uid());
create policy "orders owner or customer read" on public.orders for select to authenticated
  using (customer_id = auth.uid() or exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));
create policy "orders owner update" on public.orders for update to authenticated
  using (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));

create policy "order items customer insert" on public.order_items for insert to authenticated
  with check (exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid()));
create policy "order items owner or customer read" on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders o
    left join public.stores s on s.id = o.store_id
    where o.id = order_id and (o.customer_id = auth.uid() or s.owner_id = auth.uid())
  ));

-- Cart, follows, saved: each shopper manages only their own.
create policy "cart own" on public.cart_items for all to authenticated
  using (shopper_id = auth.uid()) with check (shopper_id = auth.uid());
create policy "follows own" on public.follows for all to authenticated
  using (shopper_id = auth.uid()) with check (shopper_id = auth.uid());
create policy "saved own" on public.saved_items for all to authenticated
  using (shopper_id = auth.uid()) with check (shopper_id = auth.uid());

commit;
