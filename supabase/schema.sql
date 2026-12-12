-- JDORA — Supabase schema (run in Supabase > SQL Editor)
-- Tables mirror the local-storage data model used by lib/db.js.
-- Enable Row Level Security and add policies per your auth setup
-- (Supabase Auth, email sign-in) before going live with real sellers.

create table if not exists stores (
  id text primary key,
  owner_id uuid references auth.users(id),
  name text not null check (char_length(name) <= 60),
  tagline text check (char_length(tagline) <= 140),
  niche text,
  owner_name text,
  template_key text not null default 'boutique',
  created_at timestamptz not null default now()
);

create table if not exists collections (
  id text primary key,
  store_id text not null references stores(id) on delete cascade,
  name text not null check (char_length(name) <= 60),
  position int not null default 0
);

create table if not exists products (
  id text primary key,
  store_id text not null references stores(id) on delete cascade,
  collection_id text references collections(id) on delete set null,
  name text not null check (char_length(name) <= 120),
  description text check (char_length(description) <= 600),
  price_cents int not null check (price_cents >= 0),
  cost_cents int,
  status text not null default 'published' check (status in ('draft','published')),
  tile int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id text primary key,
  store_id text not null references stores(id) on delete cascade,
  customer_name text check (char_length(customer_name) <= 80),
  total_cents int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id text primary key,
  order_id text not null references orders(id) on delete cascade,
  product_id text not null references products(id),
  quantity int not null default 1,
  price_cents int not null
);

create table if not exists cart_items (
  id text primary key,
  shopper_id text not null,
  product_id text not null references products(id) on delete cascade,
  quantity int not null default 1
);

create table if not exists follows (
  shopper_id text not null,
  store_id text not null references stores(id) on delete cascade,
  primary key (shopper_id, store_id)
);

create table if not exists saved_items (
  shopper_id text not null,
  product_id text not null references products(id) on delete cascade,
  primary key (shopper_id, product_id)
);

create index if not exists idx_products_store on products(store_id);
create index if not exists idx_collections_store on collections(store_id);
create index if not exists idx_orders_store on orders(store_id);
