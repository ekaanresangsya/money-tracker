"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Wallet,
  Plus,
  Tags,
  LogOut,
  LayoutDashboard,
  ListOrdered,
} from "lucide-react";
import { TransactionModal } from "@/components/TransactionModal";
import { CategoryModal } from "@/components/CategoryModal";
import { ThemePresetPicker } from "@/components/ThemePresetPicker";
import { ColorModeToggle } from "@/components/ColorModeToggle";
import { isDemoUser } from "@/lib/demo-store";
import type {
  Category,
  TransactionWithCategory,
  UserPreferences,
} from "@/types/database";

interface AppShellProps {
  userId: string;
  userEmail: string;
  categories: Category[];
  preferences: UserPreferences;
  isTxModalOpen: boolean;
  editingTx: TransactionWithCategory | null;
  isCatModalOpen: boolean;
  onOpenNewTx: () => void;
  onCloseTxModal: () => void;
  onOpenCatModal: () => void;
  onCloseCatModal: () => void;
  onTxSaved: () => void;
  onCategoriesUpdated: () => void;
  children: React.ReactNode;
}

export function AppShell({
  userId,
  userEmail,
  categories,
  preferences,
  isTxModalOpen,
  editingTx,
  isCatModalOpen,
  onOpenNewTx,
  onCloseTxModal,
  onOpenCatModal,
  onCloseCatModal,
  onTxSaved,
  onCategoriesUpdated,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    if (isDemo) {
      router.push("/login");
      return;
    }
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const isDemo = isDemoUser(userId);
  const overviewHref = isDemo ? "/demo" : "/dashboard";
  const transactionsHref = isDemo ? "/demo/transactions" : "/transactions";
  const isDashboard = isDemo
    ? pathname === "/demo"
    : pathname.startsWith("/dashboard");
  const isTransactions = isDemo
    ? pathname.startsWith("/demo/transactions")
    : pathname.startsWith("/transactions");

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-[var(--card)] border-r border-[var(--border)] z-30">
        <div className="p-5 border-b border-[var(--border)] flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center shadow-xs shrink-0">
            <Wallet className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-tight truncate">
              Money Tracker
            </h1>
            <p className="text-[11px] text-[var(--muted-foreground)] truncate">
              Personal Finance
            </p>
          </div>
        </div>

        <div className="p-4">
          <button
            type="button"
            onClick={onOpenNewTx}
            className="w-full py-2.5 px-4 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-95 active:scale-[0.99] text-sm font-semibold flex items-center justify-center gap-2 shadow-sm shadow-[var(--primary)]/25 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Catat Transaksi
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          <Link
            href={overviewHref}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
              isDashboard
                ? "bg-[var(--primary)]/12 text-[var(--primary)] font-semibold"
                : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Overview</span>
          </Link>

          <Link
            href={transactionsHref}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
              isTransactions
                ? "bg-[var(--primary)]/12 text-[var(--primary)] font-semibold"
                : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            <ListOrdered className="h-4 w-4" />
            <span>Transaksi</span>
          </Link>

          <button
            type="button"
            onClick={onOpenCatModal}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition cursor-pointer"
          >
            <Tags className="h-4 w-4" />
            <span>Kelola Kategori</span>
          </button>
        </nav>

        <div className="p-4 border-t border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[var(--muted-foreground)]">
              Tampilan
            </span>
            <ColorModeToggle
              initialMode={preferences.color_mode}
              isDemo={isDemo}
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[var(--muted-foreground)]">
              Tema Warna
            </span>
            <ThemePresetPicker
              initialPreset={preferences.theme_preset}
              isDemo={isDemo}
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <p className="text-xs text-[var(--muted-foreground)] truncate">
              {userEmail}
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:bg-[var(--muted)] transition cursor-pointer shrink-0"
              title="Keluar"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-[var(--card)]/85 backdrop-blur-xl border-b border-[var(--border)]/80">
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs shadow-[var(--primary)]/25 flex items-center justify-center shrink-0">
              <Wallet className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold tracking-tight leading-tight">
                Money Tracker
              </h1>
              <p className="text-[11px] text-[var(--muted-foreground)] truncate">
                {userEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <ColorModeToggle
              initialMode={preferences.color_mode}
              isDemo={isDemo}
            />
            <ThemePresetPicker
              initialPreset={preferences.theme_preset}
              isDemo={isDemo}
            />
            <button
              type="button"
              onClick={onOpenCatModal}
              className="p-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
              title="Kategori"
            >
              <Tags className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="p-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--primary)] cursor-pointer"
              title="Keluar"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pb-28 lg:pb-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
          {isDemo && (
            <div className="rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/25 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[var(--foreground)]">
                <strong>Mode Demo:</strong> Data contoh tersimpan sementara di
                browser. Masuk dengan Google untuk menyimpan ke cloud.
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="font-semibold text-[var(--primary)] underline underline-offset-4 cursor-pointer"
              >
                Masuk dengan Google
              </button>
            </div>
          )}
          {children}
        </div>
      </main>

      {/* Mobile Floating Bottom Navigation Dock */}
      <nav
        aria-label="Navigasi utama"
        className="lg:hidden fixed bottom-3 inset-x-4 z-40 pointer-events-none"
      >
        <div className="pointer-events-auto max-w-md mx-auto rounded-2xl bg-[var(--card)]/90 backdrop-blur-xl border border-[var(--border)] shadow-xl shadow-black/10 dark:shadow-black/40 px-3 py-1.5 grid grid-cols-3 items-center">
          <Link
            href={overviewHref}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[11px] font-medium transition ${
              isDashboard
                ? "bg-[var(--primary)]/12 text-[var(--primary)] font-semibold"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Overview</span>
          </Link>

          <div className="flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={onOpenNewTx}
              aria-label="Catat Transaksi"
              className="h-11 w-14 rounded-xl bg-[var(--primary)] hover:opacity-95 active:scale-95 text-[var(--primary-foreground)] shadow-md shadow-[var(--primary)]/30 flex items-center justify-center transition cursor-pointer"
            >
              <Plus className="h-5 w-5 stroke-[2.5]" />
            </button>
          </div>

          <Link
            href={transactionsHref}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[11px] font-medium transition ${
              isTransactions
                ? "bg-[var(--primary)]/12 text-[var(--primary)] font-semibold"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            <ListOrdered className="h-4 w-4" />
            <span>Transaksi</span>
          </Link>
        </div>
      </nav>

      {isTxModalOpen && (
        <TransactionModal
          key={editingTx?.id ?? "new"}
          isOpen={isTxModalOpen}
          onClose={onCloseTxModal}
          onSaved={onTxSaved}
          categories={categories}
          userId={userId}
          editingTransaction={editingTx}
        />
      )}

      {isCatModalOpen && (
        <CategoryModal
          isOpen={isCatModalOpen}
          onClose={onCloseCatModal}
          onUpdated={onCategoriesUpdated}
          categories={categories}
          userId={userId}
        />
      )}
    </div>
  );
}
