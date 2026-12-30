-- Jalankan migrasi ini jika sebelumnya sudah menjalankan schema.sql versi awal
-- Mengubah skema menjadi 1 tabel categories dengan kolom parent_id

alter table public.categories
  add column if not exists parent_id uuid references public.categories(id) on delete cascade;

-- Hapus constraint lama agar nama sub-kategori bisa fleksibel per parent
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

-- Bersihkan kolom/tabel subcategories jika sempat dibuat dari versi sebelumnya
alter table public.transactions drop column if exists subcategory_id;
drop table if exists public.subcategories;
