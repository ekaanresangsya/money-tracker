"use client";

import {
  Utensils,
  Coffee,
  Pizza,
  Car,
  Fuel,
  Bus,
  Bike,
  ShoppingBag,
  ShoppingCart,
  Receipt,
  Zap,
  Droplets,
  Wifi,
  Smartphone,
  Film,
  Gamepad2,
  Music,
  HeartPulse,
  Dumbbell,
  Sparkles,
  Baby,
  PawPrint,
  HeartHandshake,
  Wallet,
  PiggyBank,
  CreditCard,
  Landmark,
  Gift,
  Briefcase,
  Laptop,
  TrendingUp,
  GraduationCap,
  Home,
  Wrench,
  Plane,
  Tag,
} from "lucide-react";

export const CATEGORY_ICON_OPTIONS: { id: string; label: string }[] = [
  { id: "tag", label: "Otomatis / Tag" },
  { id: "utensils", label: "Makanan" },
  { id: "coffee", label: "Kopi & Minuman" },
  { id: "pizza", label: "Jajan / Cemilan" },
  { id: "shopping-cart", label: "Belanja Bulanan" },
  { id: "shopping-bag", label: "Belanja / Fashion" },
  { id: "car", label: "Mobil / Transportasi" },
  { id: "bike", label: "Motor / Sepeda" },
  { id: "bus", label: "Transportasi Umum" },
  { id: "fuel", label: "BBM / Bensin" },
  { id: "receipt", label: "Tagihan" },
  { id: "zap", label: "Listrik" },
  { id: "droplets", label: "Air / PDAM" },
  { id: "wifi", label: "Internet / WiFi" },
  { id: "smartphone", label: "Pulsa / Gadget" },
  { id: "home", label: "Rumah / Kos" },
  { id: "wrench", label: "Servis / Perbaikan" },
  { id: "film", label: "Hiburan / Film" },
  { id: "gamepad-2", label: "Game" },
  { id: "music", label: "Musik / Konser" },
  { id: "heart-pulse", label: "Kesehatan" },
  { id: "dumbbell", label: "Olahraga / Gym" },
  { id: "sparkles", label: "Perawatan / Salon" },
  { id: "baby", label: "Anak / Keluarga" },
  { id: "paw-print", label: "Hewan Peliharaan" },
  { id: "heart-handshake", label: "Donasi / Sedekah" },
  { id: "graduation-cap", label: "Pendidikan" },
  { id: "plane", label: "Travel / Liburan" },
  { id: "wallet", label: "Gaji / Dompet" },
  { id: "piggy-bank", label: "Tabungan" },
  { id: "credit-card", label: "Kartu Kredit / Cicilan" },
  { id: "landmark", label: "Bank / Pajak" },
  { id: "gift", label: "Bonus / Hadiah" },
  { id: "briefcase", label: "Kantor / Bisnis" },
  { id: "laptop", label: "Freelance / Kerja" },
  { id: "trending-up", label: "Investasi" },
];

function inferIconKeyFromName(name?: string): string {
  if (!name) return "tag";
  const n = name.toLowerCase();

  if (/kopi|coffee|minum|cafe|teh|boba/.test(n)) return "coffee";
  if (/pizza|snack|cemilan|jajan|roti|kue/.test(n)) return "pizza";
  if (/makan|food|kuliner|sarapan|siang|malam|masak/.test(n)) return "utensils";
  if (/bensin|bbm|pertalite|pertamax|solar/.test(n)) return "fuel";
  if (/motor|sepeda|ojek/.test(n)) return "bike";
  if (/bus|kereta|mrt|lrt|krl|transjakarta|angkot/.test(n)) return "bus";
  if (/transport|tol|taksi|parkir|mobil/.test(n)) return "car";
  if (/supermarket|minimarket|groceries|bulanan|dapur/.test(n))
    return "shopping-cart";
  if (/belanja|shop|pakaian|baju|sepatu|kebutuhan/.test(n))
    return "shopping-bag";
  if (/listrik|pln|token/.test(n)) return "zap";
  if (/air|pdam/.test(n)) return "droplets";
  if (/wifi|internet/.test(n)) return "wifi";
  if (/pulsa|hp|handphone|gadget|paket data/.test(n)) return "smartphone";
  if (/tagihan|utilitas/.test(n)) return "receipt";
  if (/game|steam|playstation|top up/.test(n)) return "gamepad-2";
  if (/musik|spotify|konser/.test(n)) return "music";
  if (/hiburan|nonton|film|streaming|bioskop|netflix/.test(n)) return "film";
  if (/gym|olahraga|fitness|lari|futsal|badminton/.test(n)) return "dumbbell";
  if (/kesehatan|obat|dokter|klinik|rs|medis|rumah sakit/.test(n))
    return "heart-pulse";
  if (/personal|perawatan|haircut|salon|skincare|potong rambut|grooming/.test(n))
    return "sparkles";
  if (/anak|bayi|keluarga|susu|popok/.test(n)) return "baby";
  if (/kucing|anjing|hewan|pet/.test(n)) return "paw-print";
  if (/donasi|sedekah|zakat|infaq|amal|sumbangan/.test(n))
    return "heart-handshake";
  if (/tabung|dana darurat|simpanan/.test(n)) return "piggy-bank";
  if (/cicilan|kredit|paylater|pinjaman/.test(n)) return "credit-card";
  if (/pajak|bank|admin|transfer/.test(n)) return "landmark";
  if (/gaji|salary|upah/.test(n)) return "wallet";
  if (/bonus|hadiah|thr/.test(n)) return "gift";
  if (/bisnis|kantor|usaha/.test(n)) return "briefcase";
  if (/freelance|project|kerja|jasa/.test(n)) return "laptop";
  if (/investasi|saham|reksadana|dividen|crypto/.test(n))
    return "trending-up";
  if (/pendidikan|kursus|buku|sekolah|kuliah/.test(n))
    return "graduation-cap";
  if (/servis|perbaikan|tukang|bengkel/.test(n)) return "wrench";
  if (/rumah|sewa|kos|kontrakan|perabot/.test(n)) return "home";
  if (/travel|liburan|hotel|tiket|pesawat/.test(n)) return "plane";

  return "tag";
}

interface CategoryIconProps {
  icon?: string | null;
  categoryName?: string;
  className?: string;
}

export function CategoryIcon({
  icon,
  categoryName,
  className = "h-4 w-4",
}: CategoryIconProps) {
  const raw = icon?.toLowerCase() ?? "";
  const key = raw && raw !== "tag" ? raw : inferIconKeyFromName(categoryName);

  switch (key) {
    case "utensils":
      return <Utensils className={className} />;
    case "coffee":
      return <Coffee className={className} />;
    case "pizza":
      return <Pizza className={className} />;
    case "car":
      return <Car className={className} />;
    case "fuel":
      return <Fuel className={className} />;
    case "bus":
      return <Bus className={className} />;
    case "bike":
      return <Bike className={className} />;
    case "shopping-bag":
      return <ShoppingBag className={className} />;
    case "shopping-cart":
      return <ShoppingCart className={className} />;
    case "receipt":
      return <Receipt className={className} />;
    case "zap":
      return <Zap className={className} />;
    case "droplets":
      return <Droplets className={className} />;
    case "wifi":
      return <Wifi className={className} />;
    case "smartphone":
      return <Smartphone className={className} />;
    case "film":
      return <Film className={className} />;
    case "gamepad-2":
      return <Gamepad2 className={className} />;
    case "music":
      return <Music className={className} />;
    case "heart-pulse":
      return <HeartPulse className={className} />;
    case "dumbbell":
      return <Dumbbell className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "baby":
      return <Baby className={className} />;
    case "paw-print":
      return <PawPrint className={className} />;
    case "heart-handshake":
      return <HeartHandshake className={className} />;
    case "wallet":
      return <Wallet className={className} />;
    case "piggy-bank":
      return <PiggyBank className={className} />;
    case "credit-card":
      return <CreditCard className={className} />;
    case "landmark":
      return <Landmark className={className} />;
    case "gift":
      return <Gift className={className} />;
    case "briefcase":
      return <Briefcase className={className} />;
    case "laptop":
      return <Laptop className={className} />;
    case "trending-up":
      return <TrendingUp className={className} />;
    case "graduation-cap":
      return <GraduationCap className={className} />;
    case "home":
      return <Home className={className} />;
    case "wrench":
      return <Wrench className={className} />;
    case "plane":
      return <Plane className={className} />;
    default:
      return <Tag className={className} />;
  }
}
