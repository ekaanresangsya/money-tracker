-- Jalankan migrasi ini di Supabase SQL Editor untuk fitur Total Anggaran Bulanan (keseluruhan)

alter table public.user_preferences
  add column if not exists monthly_budget_limit numeric(14, 2)
  check (monthly_budget_limit is null or monthly_budget_limit > 0);
