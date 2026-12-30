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
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const isDashboard = pathname.startsWith("/dashboard");
  const isTransactions = pathname.startsWith("/transactions");

  return (
    <div className="min-h-screen bg-[#f7f5f0] dark:bg-[#111210] pb-28">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#f7f5f0]/90 dark:bg-[#111210]/90 backdrop-blur-md border-b border-[#e6e2d8] dark:border-zinc-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center shrink-0">
              <Wallet className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
                Money Tracker
              </h1>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                {userEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCatModal}
              className="px-3 py-1.5 rounded-lg border border-[#e6e2d8] dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Tags className="h-3.5 w-3.5" />
              <span>Kategori</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="p-2 rounded-lg border border-[#e6e2d8] dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-500 hover:text-orange-700 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/30 transition cursor-pointer"
              title="Keluar"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {children}
      </main>

      {/* Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi utama"
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#191b18]/95 backdrop-blur-md border-t border-[#e6e2d8] dark:border-zinc-800"
      >
        <div className="max-w-md mx-auto grid grid-cols-3 items-center h-16 px-4">
          <Link
            href="/dashboard"
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition ${
              isDashboard
                ? "text-zinc-900 dark:text-zinc-100 font-semibold"
                : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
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
              className="h-14 w-14 rounded-full bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 active:scale-95 text-white dark:text-zinc-900 shadow-lg shadow-zinc-900/20 ring-4 ring-[#f7f5f0] dark:ring-[#111210] flex items-center justify-center transition cursor-pointer"
            >
              <Plus className="h-6 w-6 stroke-[2.25]" />
            </button>
            <span className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
              Catat
            </span>
          </div>

          <Link
            href="/transactions"
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition ${
              isTransactions
                ? "text-zinc-900 dark:text-zinc-100 font-semibold"
                : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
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
