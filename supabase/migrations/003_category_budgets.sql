-- Jalankan migrasi ini di Supabase SQL Editor untuk fitur Budgeting Bulanan per Kategori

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

alter table public.category_budgets enable row level security;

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

drop trigger if exists trg_category_budgets_updated_at on public.category_budgets;
create trigger trg_category_budgets_updated_at
  before update on public.category_budgets
  for each row
  execute function public.set_updated_at();
