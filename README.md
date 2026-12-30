# Money Tracker

Aplikasi web pencatat pengeluaran dan pemasukan sehari-hari berbasis **Next.js** dan **Supabase**.

> **Catatan:** Project ini di-generate oleh AI sebagai asisten pengembangan, termasuk struktur kode, skema database Supabase, serta komponen antarmuka.

---

## Fitur Utama

- **Autentikasi Supabase**
  - Registrasi (`/register`), Login (`/login`), callback verifikasi (`/auth/callback`), dan proteksi rute melalui [src/proxy.ts](src/proxy.ts).
- **Pencatatan Transaksi Lengkap (Tanggal & Jam)**
  - Catat pengeluaran (`expense`) dan pemasukan (`income`) dengan tanggal dan jam spesifik (`occurred_at`), nominal, serta catatan opsional.
- **Kategori & Sub-Kategori Fleksibel**
  - Menggunakan 1 tabel `categories` dengan relasi `parent_id` (self-referencing).
  - Pengguna bebas memilih kategori utama saja atau memilih hingga ke sub-kategori.
  - Pengelola kategori kustom untuk menambah/menghapus kategori, warna, dan sub-kategori.
  - Kategori & sub-kategori bawaan otomatis dibuat saat user baru mendaftar (`on_auth_user_created`).
- **Dashboard Overview & Grafik**
  - Filter periode **Harian**, **Mingguan**, **Bulanan**, dan **Tahunan** lengkap dengan navigasi periode sebelumnya/berikutnya.
  - Kartu ringkasan **Total Pemasukan**, **Total Pengeluaran**, dan **Selisih Bersih**.
  - **Bar Chart** perbandingan pengeluaran & pemasukan per kategori utama dan **Donut Chart** proporsi persentase per kategori.
  - Riwayat transaksi dengan pencarian dan filter tipe.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Bahasa:** TypeScript
- **Styling:** Tailwind CSS v4
- **Backend & Auth:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`) + Row Level Security (RLS)
- **Grafik & Ikon:** Recharts, Lucide React

---

## Cara Menjalankan

### 1. Setup Database Supabase

1. Buat project baru di [Supabase](https://supabase.com/dashboard).
2. Buka **SQL Editor**, salin dan jalankan isi file [`supabase/schema.sql`](supabase/schema.sql).
   - File ini akan membuat tabel `categories` dan `transactions`, mengaktifkan RLS, serta memasang trigger seed kategori bawaan.

### 2. Konfigurasi Environment Variables

Salin `.env.example` menjadi `.env.local`:

```bash
cp .env.example .env.local
```

Isi dengan kredensial dari **Supabase Dashboard → Project Settings → Data API / API Keys**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Jalankan Aplikasi

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser, lalu daftar akun baru di `/register`.

---

## Struktur Utama

```text
├── supabase/
│   ├── schema.sql                  # Skema database, RLS, dan trigger seed kategori
│   └── migrations/
│       └── 001_parent_categories.sql
├── src/
│   ├── proxy.ts                    # Proteksi rute & refresh session Supabase (Next.js 16)
│   ├── app/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── auth/callback/route.ts
│   │   └── dashboard/page.tsx
│   ├── components/
│   │   ├── DashboardClient.tsx
│   │   ├── OverviewCharts.tsx
│   │   ├── TransactionList.tsx
│   │   ├── TransactionModal.tsx
│   │   └── CategoryModal.tsx
│   ├── lib/
│   │   ├── format.ts
│   │   └── supabase/
│   └── types/
│       └── database.ts
└── .env.example
```
