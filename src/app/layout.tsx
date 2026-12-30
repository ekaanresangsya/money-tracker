import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Money Tracker — Catat Pengeluaran & Pemasukan",
  description:
    "Aplikasi pencatat pengeluaran dan pemasukan harian dengan grafik kategori berbasis Next.js dan Supabase.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
