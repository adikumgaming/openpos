-- Run once in a SEPARATE Supabase project for this store.
create table if not exists public.telegram_orders (
 id bigint generated always as identity primary key,
 owner_id uuid not null references auth.users(id) default auth.uid(),
 customer_name text not null check (length(trim(customer_name)) between 1 and 150),
 telegram_username text not null default '',
 item_description text not null check (length(trim(item_description)) between 1 and 500),
 quantity integer not null check (quantity between 1 and 10000),
 unit_price numeric(12,2) not null check (unit_price >= 0),
 payment_method text not null default 'UPI',
 payment_status text not null default 'pending' check (payment_status in ('pending','paid','refunded')),
 order_status text not null default 'pending' check (order_status in ('pending','completed','cancelled')),
 created_at timestamptz not null default now()
);
alter table public.telegram_orders enable row level security;
create policy "Owner reads telegram orders" on public.telegram_orders for select to authenticated using (owner_id = auth.uid());
create policy "Owner inserts telegram orders" on public.telegram_orders for insert to authenticated with check (owner_id = auth.uid());
create policy "Owner updates telegram orders" on public.telegram_orders for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "Owner deletes telegram orders" on public.telegram_orders for delete to authenticated using (owner_id = auth.uid());
create index if not exists telegram_orders_owner_date on public.telegram_orders(owner_id,created_at desc);
