-- ReneMart initial schema
-- Customer data and uploaded files are accessed through trusted server routes only.
-- Do not add public/anon policies to these tables or storage buckets.

create extension if not exists pgcrypto;

create table if not exists public.product_searches (
  id uuid primary key default gen_random_uuid(),
  image_path text not null,
  identified_name text,
  brand text,
  model text,
  attributes jsonb not null default '{}'::jsonb,
  search_status text not null default 'pending'
    check (search_status in ('pending', 'identified', 'searching', 'results_found', 'not_found', 'failed')),
  created_at timestamptz not null default now()
);

create table if not exists public.supplier_matches (
  id uuid primary key default gen_random_uuid(),
  product_search_id uuid not null references public.product_searches(id) on delete cascade,
  supplier_name text not null,
  supplier_product_id text,
  product_url text not null,
  image_url text,
  title text not null,
  variant_details jsonb not null default '{}'::jsonb,
  unit_price numeric(12, 2),
  currency char(3) not null default 'USD',
  minimum_order_quantity integer,
  availability_status text not null default 'unverified'
    check (availability_status in ('unverified', 'available', 'unavailable', 'unknown')),
  match_type text not null default 'similar'
    check (match_type in ('exact', 'similar', 'possible')),
  source_checked_at timestamptz,
  source_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint supplier_price_nonnegative check (unit_price is null or unit_price >= 0),
  constraint supplier_moq_positive check (minimum_order_quantity is null or minimum_order_quantity > 0)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  product_search_id uuid not null references public.product_searches(id),
  supplier_match_id uuid references public.supplier_matches(id),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  delivery_address jsonb not null,
  currency char(3) not null default 'USD',
  supplier_unit_price numeric(12, 2) not null,
  markup_multiplier numeric(5, 2) not null default 2.50,
  product_price numeric(12, 2) not null,
  shipping_price numeric(12, 2),
  final_total numeric(12, 2),
  status text not null default 'awaiting_shipping_quote'
    check (status in ('awaiting_shipping_quote', 'awaiting_customer_payment', 'payment_submitted', 'payment_verified', 'cancelled')),
  shipping_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint order_prices_nonnegative check (
    supplier_unit_price >= 0 and product_price >= 0
    and (shipping_price is null or shipping_price >= 0)
    and (final_total is null or final_total >= 0)
  ),
  constraint order_markup_positive check (markup_multiplier > 0)
);

create table if not exists public.payment_proofs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  storage_path text not null,
  original_filename text,
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected')),
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists supplier_matches_search_id_idx
  on public.supplier_matches(product_search_id);
create index if not exists orders_status_created_idx
  on public.orders(status, created_at desc);
create index if not exists orders_email_idx
  on public.orders(lower(customer_email));
create index if not exists payment_proofs_order_id_idx
  on public.payment_proofs(order_id);

-- Private buckets. Access will be performed by server-side code using the service role.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-uploads', 'product-uploads', false, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('payment-proofs', 'payment-proofs', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

alter table public.product_searches enable row level security;
alter table public.supplier_matches enable row level security;
alter table public.orders enable row level security;
alter table public.payment_proofs enable row level security;

-- Intentionally no anon/authenticated policies.
-- Server routes must validate input and use the Supabase service role key.
