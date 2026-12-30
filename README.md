# Money Tracker

Aplikasi web pencatat pengeluaran dan pemasukan sehari-hari berbasis **Next.js** dan **Supabase**, dengan dukungan **PWA (Progressive Web App)** agar dapat dipasang di *home screen* HP.

**Live Preview:** [https://money-tracker-vert-eight.vercel.app/](https://money-tracker-vert-eight.vercel.app/)

> **Catatan:** Project ini di-generate oleh AI sebagai asisten pengembangan, termasuk struktur kode, skema database Supabase, API routes, serta komponen antarmuka.

---

## Fitur Utama

- **Autentikasi & Keamanan Server-Side**
  - Autentikasi menggunakan **Google OAuth** di `/login` (`/register` otomatis dialihkan ke `/login`), callback di `/auth/callback`, dan proteksi rute melalui [src/proxy.ts](src/proxy.ts).
  - Tersedia **Mode Demo (Tanpa Login)** di `/login` yang langsung mengarah ke URL terpisah (`/demo` & `/demo/transactions`) dengan data contoh realistis di browser (`localStorage`), sehingga mudah dilacak di Analytics dan pengunjung dapat mencoba seluruh fitur tanpa membuat akun.
  - Seluruh query database dan autentikasi berjalan **di sisi server** melalui Server Components (*preload* data awal) dan Next.js API Route Handlers (`/api/auth/*`, `/api/transactions/*`, `/api/categories/*`), serta verifikasi JWT lokal (`getClaims`) di [src/proxy.ts](src/proxy.ts) agar loading cepat dan endpoint REST Supabase tidak terekspos di browser.
  - Indikator loading berkelanjutan saat proses login/redirect dan **shimmer skeleton loading** saat memuat data.
- **Pencatatan Transaksi Lengkap (Tanggal & Jam)**
  - Catat pengeluaran (`expense`) dan pemasukan (`income`) dengan *date & time picker* kalender (`react-day-picker`, format 24 jam), input nominal dengan pemisah ribuan otomatis, pemilih kategori & sub-kategori terpadu (*expand/collapse* dan pencarian), serta catatan *multi-line*.
  - Tombol **Catat** yang menonjol di tengah menu bawah untuk akses cepat satu tangan di perangkat mobile.
- **Kategori & Sub-Kategori Fleksibel**
  - Menggunakan 1 tabel `categories` dengan relasi `parent_id` (self-referencing).
  - Pengguna bebas memilih kategori utama saja atau memilih hingga ke sub-kategori.
  - Pengelola kategori kustom untuk menambah, mengedit (nama & warna), dan menghapus kategori serta sub-kategori (dilengkapi pop-up konfirmasi pada setiap aksi hapus kategori, sub-kategori, maupun transaksi).
  - Kategori & sub-kategori bawaan otomatis dibuat saat user baru mendaftar (`on_auth_user_created`).
- **Desain Modern (OKLCh Design Tokens & Theme Presets)**
  - Menggunakan sistem token warna **OKLCh** (`--background`, `--card`, `--muted`, `--border`, `--primary`, `--chart-income`, `--chart-expense`) di Tailwind CSS v4 (mendukung Light & Dark Mode otomatis).
  - Dilengkapi **Theme Preset Switcher** (*Amber*, *Ocean*, *Forest*, *Berry*) dan pengalih mode **Light / Dark / Follow System** yang tersimpan di database (`user_preferences`) sehingga sinkron di semua perangkat.
  - Layout responsif: **Sidebar kiri** di desktop (`lg+`) dan **Bottom Navigation Bar** dengan tombol tengah **Catat** di perangkat mobile.
- **Halaman Terpisah dengan Bottom Navigation**
  - **Overview (`/dashboard`):** Filter periode **Harian**, **Mingguan**, **Bulanan**, dan **Tahunan** (pilihan tab periode terakhir otomatis tersimpan di database), kartu ringkasan (Total Pemasukan, Total Pengeluaran, Selisih Bersih beserta ringkasan bulanannya saat tidak di tab Bulanan), **Anggaran Bulanan (Keseluruhan & per Kategori)** dengan *progress bar* peringatan, **Grafik Tren Arus Kas (*Time-Series*)**, **Bar Chart** per kategori, dan **Donut Chart** proporsi persentase per kategori.
  - **Transaksi (`/transactions`):** Daftar riwayat transaksi responsif (mobile-friendly), pencarian catatan/kategori, filter tipe dan filter kategori (*custom dropdown*), pemilih **Rentang Tanggal Kustom (*Custom Date Range*)**, edit/hapus transaksi, serta **Export ke Excel (`.xlsx`) dan PDF (`.pdf`)**.
- **Progressive Web App (PWA)**
  - Dilengkapi Web App Manifest (`/manifest.webmanifest`), Service Worker ([public/sw.js](public/sw.js)), dan ikon Android (`192x192`, `512x512`) serta iOS (`apple-touch-icon.png`) agar dapat di-install ke *home screen* HP.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Bahasa:** TypeScript
- **Styling:** Tailwind CSS v4
- **Backend & Auth:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`) + Row Level Security (RLS) via Server API Routes
- **Grafik & Ikon:** Recharts, Lucide React
- **Export Laporan:** SheetJS (`xlsx`), jsPDF (`jspdf`, `jspdf-autotable`)
- **Analytics & Monitoring:** Vercel Analytics (`@vercel/analytics/next`), Vercel Speed Insights (`@vercel/speed-insights/next`)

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
├── public/
│   ├── sw.js                       # Service Worker PWA (network-first + static cache)
│   ├── pwa-192x192.png
│   ├── pwa-512x512.png
│   └── apple-touch-icon.png
├── supabase/
│   ├── schema.sql                  # Skema database, RLS, dan trigger seed kategori
│   └── migrations/
│       ├── 001_parent_categories.sql
│       ├── 002_user_preferences.sql
│       └── 003_category_budgets.sql
│       └── 004_overall_monthly_budget.sql
├── src/
│   ├── proxy.ts                    # Proteksi rute & refresh session Supabase (Next.js 16)
│   ├── app/
│   │   ├── manifest.ts             # Web App Manifest PWA
│   │   ├── icon.svg                # Favicon custom
│   │   ├── api/
│   │   │   ├── auth/               # Google OAuth, demo, & logout server routes
│   │   │   ├── budgets/            # CRUD anggaran bulanan per kategori
│   │   │   ├── categories/         # CRUD kategori server routes
│   │   │   ├── preferences/        # Simpan & muat preferensi user di database
│   │   │   └── transactions/       # CRUD transaksi server routes
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── auth/callback/route.ts
│   │   ├── dashboard/              # Halaman Overview & Grafik
│   │   ├── transactions/           # Halaman Daftar Transaksi & Export
│   │   └── demo/                   # Halaman Mode Demo (/demo & /demo/transactions)
│   ├── components/
│   │   ├── AppShell.tsx            # Header, Bottom Navigation Bar, & Modals
│   │   ├── PeriodBar.tsx           # Filter periode (Harian/Mingguan/Bulanan/Tahunan)
│   │   ├── DashboardClient.tsx
│   │   ├── TransactionsClient.tsx
│   │   ├── OverviewCharts.tsx      # Tren Arus Kas, Bar Chart, & Donut Chart
│   │   ├── TransactionList.tsx
│   │   ├── TransactionModal.tsx
│   │   ├── CategoryModal.tsx
│   │   ├── Skeletons.tsx           # Shimmer skeleton loading
│   │   └── PwaRegister.tsx
│   ├── hooks/
│   │   └── useTrackerPeriodData.ts
│   ├── lib/
│   │   ├── export.ts               # Utilitas export Excel & PDF
│   │   ├── format.ts
│   │   └── supabase/
│   └── types/
│       └── database.ts
└── .env.example
```
