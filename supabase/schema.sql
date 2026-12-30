-- Money Tracker Supabase Schema (Single categories table with parent_id)
-- Jalankan SQL ini di Supabase SQL Editor

create extension if not exists "pgcrypto";

-- 1. Tabel Kategori & Sub-Kategori (Self-referencing via parent_id)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  parent_id uuid references public.categories(id) on delete cascade,
  name text not null,
  type text not null check (type in ('expense', 'income')),
  color text not null default '#10b981',
  icon text not null default 'tag',
  created_at timestamptz not null default now()
);

alter table public.categories
  add column if not exists parent_id uuid references public.categories(id) on delete cascade;

alter table public.categories
  drop constraint if exists categories_user_id_name_type_key;

create unique index if not exists idx_categories_unique_root
  on public.categories (user_id, name, type)
  where parent_id is null;

create unique index if not exists idx_categories_unique_child
  on public.categories (user_id, parent_id, name)
  where parent_id is not null;

create index if not exists idx_categories_user_parent
  on public.categories (user_id, parent_id);

-- 2. Tabel Transaksi (Tanggal & Jam spesifik via occurred_at)
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  type text not null check (type in ('expense', 'income')),
  amount numeric(14, 2) not null check (amount > 0),
  occurred_at timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2c. Tabel Anggaran Bulanan per Kategori
create table if not exists public.category_budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  monthly_limit numeric(14, 2) not null check (monthly_limit > 0),
  updated_at timestamptz not null default now(),
  unique (user_id, category_id)
);

create index if not exists idx_category_budgets_user
  on public.category_budgets (user_id);

create index if not exists idx_transactions_user_occurred
  on public.transactions (user_id, occurred_at desc);

create index if not exists idx_transactions_user_category
  on public.transactions (user_id, category_id);

-- 2b. Tabel Preferensi User (periode terakhir, tema warna, mode terang/gelap)
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_period text not null default 'monthly' check (last_period in ('daily', 'weekly', 'monthly', 'yearly')),
  theme_preset text not null default 'amber' check (theme_preset in ('amber', 'ocean', 'forest', 'berry')),
  color_mode text not null default 'system' check (color_mode in ('light', 'dark', 'system')),
  monthly_budget_limit numeric(14, 2) check (monthly_budget_limit is null or monthly_budget_limit > 0),
  updated_at timestamptz not null default now()
);

-- 2c. Tabel Anggaran Bulanan per Kategori
create table if not exists public.category_budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  monthly_limit numeric(14, 2) not null check (monthly_limit > 0),
  updated_at timestamptz not null default now(),
  unique (user_id, category_id)
);

create index if not exists idx_category_budgets_user
  on public.category_budgets (user_id);

-- 3. Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.user_preferences enable row level security;
alter table public.category_budgets enable row level security;

drop policy if exists "Users can view own categories" on public.categories;
create policy "Users can view own categories"
  on public.categories for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own categories" on public.categories;
create policy "Users can insert own categories"
  on public.categories for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own categories" on public.categories;
create policy "Users can update own categories"
  on public.categories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own categories" on public.categories;
create policy "Users can delete own categories"
  on public.categories for delete
  using (auth.uid() = user_id);

drop policy if exists "Users can view own transactions" on public.transactions;
create policy "Users can view own transactions"
  on public.transactions for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own transactions" on public.transactions;
create policy "Users can insert own transactions"
  on public.transactions for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own transactions" on public.transactions;
create policy "Users can update own transactions"
  on public.transactions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own transactions" on public.transactions;
create policy "Users can delete own transactions"
  on public.transactions for delete
  using (auth.uid() = user_id);

drop policy if exists "Users can view own preferences" on public.user_preferences;
create policy "Users can view own preferences"
  on public.user_preferences for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own preferences" on public.user_preferences;
create policy "Users can insert own preferences"
  on public.user_preferences for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own preferences" on public.user_preferences;
create policy "Users can update own preferences"
  on public.user_preferences for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can view own budgets" on public.category_budgets;
create policy "Users can view own budgets"
  on public.category_budgets for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own budgets" on public.category_budgets;
create policy "Users can insert own budgets"
  on public.category_budgets for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own budgets" on public.category_budgets;
create policy "Users can update own budgets"
  on public.category_budgets for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own budgets" on public.category_budgets;
create policy "Users can delete own budgets"
  on public.category_budgets for delete
  using (auth.uid() = user_id);

-- 4. Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_transactions_updated_at on public.transactions;
create trigger trg_transactions_updated_at
  before update on public.transactions
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_user_preferences_updated_at on public.user_preferences;
create trigger trg_user_preferences_updated_at
  before update on public.user_preferences
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_category_budgets_updated_at on public.category_budgets;
create trigger trg_category_budgets_updated_at
  before update on public.category_budgets
  for each row
  execute function public.set_updated_at();

-- 5. Seed default categories & subcategories untuk user baru
create or replace function public.seed_default_categories(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  cat_makanan uuid;
  cat_transport uuid;
  cat_belanja uuid;
  cat_tagihan uuid;
  cat_hiburan uuid;
begin
  insert into public.categories (user_id, parent_id, name, type, color, icon)
  values
    (target_user_id, null, 'Makanan & Minuman', 'expense', '#f97316', 'utensils'),
    (target_user_id, null, 'Transportasi', 'expense', '#3b82f6', 'car'),
    (target_user_id, null, 'Belanja', 'expense', '#ec4899', 'shopping-bag'),
    (target_user_id, null, 'Tagihan & Utilitas', 'expense', '#eab308', 'receipt'),
    (target_user_id, null, 'Hiburan', 'expense', '#8b5cf6', 'film'),
    (target_user_id, null, 'Kesehatan', 'expense', '#ef4444', 'heart-pulse'),
    (target_user_id, null, 'Lainnya', 'expense', '#64748b', 'tag'),
    (target_user_id, null, 'Gaji', 'income', '#10b981', 'wallet'),
    (target_user_id, null, 'Bonus', 'income', '#14b8a6', 'gift'),
    (target_user_id, null, 'Freelance', 'income', '#06b6d4', 'laptop'),
    (target_user_id, null, 'Investasi', 'income', '#22c55e', 'trending-up'),
    (target_user_id, null, 'Lainnya', 'income', '#64748b', 'tag')
  on conflict do nothing;

  select id into cat_makanan from public.categories where user_id = target_user_id and parent_id is null and name = 'Makanan & Minuman' and type = 'expense' limit 1;
  select id into cat_transport from public.categories where user_id = target_user_id and parent_id is null and name = 'Transportasi' and type = 'expense' limit 1;
  select id into cat_belanja from public.categories where user_id = target_user_id and parent_id is null and name = 'Belanja' and type = 'expense' limit 1;
  select id into cat_tagihan from public.categories where user_id = target_user_id and parent_id is null and name = 'Tagihan & Utilitas' and type = 'expense' limit 1;
  select id into cat_hiburan from public.categories where user_id = target_user_id and parent_id is null and name = 'Hiburan' and type = 'expense' limit 1;

  if cat_makanan is not null then
    insert into public.categories (user_id, parent_id, name, type, color, icon) values
      (target_user_id, cat_makanan, 'Makan Berat', 'expense', '#f97316', 'utensils'),
      (target_user_id, cat_makanan, 'Kopi & Snack', 'expense', '#f97316', 'utensils'),
      (target_user_id, cat_makanan, 'Bahan Masak', 'expense', '#f97316', 'utensils')
    on conflict do nothing;
  end if;

  if cat_transport is not null then
    insert into public.categories (user_id, parent_id, name, type, color, icon) values
      (target_user_id, cat_transport, 'Bensin & Tol', 'expense', '#3b82f6', 'car'),
      (target_user_id, cat_transport, 'Ojek / Taksi Online', 'expense', '#3b82f6', 'car'),
      (target_user_id, cat_transport, 'Parkir', 'expense', '#3b82f6', 'car')
    on conflict do nothing;
  end if;

  if cat_belanja is not null then
    insert into public.categories (user_id, parent_id, name, type, color, icon) values
      (target_user_id, cat_belanja, 'Kebutuhan Harian', 'expense', '#ec4899', 'shopping-bag'),
      (target_user_id, cat_belanja, 'Pakaian & Aksesoris', 'expense', '#ec4899', 'shopping-bag')
    on conflict do nothing;
  end if;

  if cat_tagihan is not null then
    insert into public.categories (user_id, parent_id, name, type, color, icon) values
      (target_user_id, cat_tagihan, 'Listrik & Air', 'expense', '#eab308', 'receipt'),
      (target_user_id, cat_tagihan, 'Internet & Pulsa', 'expense', '#eab308', 'receipt')
    on conflict do nothing;
  end if;

  if cat_hiburan is not null then
    insert into public.categories (user_id, parent_id, name, type, color, icon) values
      (target_user_id, cat_hiburan, 'Nonton & Game', 'expense', '#8b5cf6', 'film'),
      (target_user_id, cat_hiburan, 'Langganan Streaming', 'expense', '#8b5cf6', 'film')
    on conflict do nothing;
  end if;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.seed_default_categories(new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 6. Seed kategori & sub-kategori bawaan untuk user yang sudah terdaftar sebelumnya
do $$
declare
  u record;
begin
  for u in select id from auth.users loop
    perform public.seed_default_categories(u.id);
  end loop;
end;
$$;
