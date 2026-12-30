-- Jalankan migrasi ini di Supabase SQL Editor untuk menyimpan preferensi user di database

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_period text not null default 'monthly' check (last_period in ('daily', 'weekly', 'monthly', 'yearly')),
  theme_preset text not null default 'amber' check (theme_preset in ('amber', 'ocean', 'forest', 'berry')),
  color_mode text not null default 'system' check (color_mode in ('light', 'dark', 'system')),
  updated_at timestamptz not null default now()
);

alter table public.user_preferences enable row level security;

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

drop trigger if exists trg_user_preferences_updated_at on public.user_preferences;
create trigger trg_user_preferences_updated_at
  before update on public.user_preferences
  for each row
  execute function public.set_updated_at();
