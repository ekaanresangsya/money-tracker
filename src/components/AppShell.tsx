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
import { createClient } from "@/lib/supabase/client";
import { TransactionModal } from "@/components/TransactionModal";
import { CategoryModal } from "@/components/CategoryModal";
import type { Category, TransactionWithCategory } from "@/types/database";

interface AppShellProps {
  userId: string;
  userEmail: string;
  categories: Category[];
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
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const isDashboard = pathname.startsWith("/dashboard");
  const isTransactions = pathname.startsWith("/transactions");

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                Money Tracker
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {userEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCatModal}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
            >
              <Tags className="h-4 w-4" />
              <span className="hidden sm:inline">Kategori</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
              title="Keluar"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {children}
      </main>

      {/* Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi utama"
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-md mx-auto grid grid-cols-3 items-center h-16 px-4">
          <Link
            href="/dashboard"
            className={`flex flex-col items-center justify-center gap-1 text-xs font-medium transition ${
              isDashboard
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <LayoutDashboard className="h-5 w-5" />
            <span>Overview</span>
          </Link>

          <div className="flex flex-col items-center justify-center -mt-6">
            <button
              type="button"
              onClick={onOpenNewTx}
              aria-label="Catat Transaksi"
              className="h-14 w-14 rounded-full bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white shadow-lg shadow-emerald-600/35 ring-4 ring-white dark:ring-slate-900 flex items-center justify-center transition cursor-pointer"
            >
              <Plus className="h-7 w-7 stroke-[2.5]" />
            </button>
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
              Catat
            </span>
          </div>

          <Link
            href="/transactions"
            className={`flex flex-col items-center justify-center gap-1 text-xs font-medium transition ${
              isTransactions
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <ListOrdered className="h-5 w-5" />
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
