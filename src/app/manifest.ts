import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Money Tracker - Catat Pengeluaran",
    short_name: "Money Tracker",
    description:
      "Aplikasi pencatat pengeluaran dan pemasukan harian dengan grafik kategori.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f7f5f0",
    theme_color: "#18181b",
    orientation: "portrait",
    icons: [
      {
        src: "/pwa-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
