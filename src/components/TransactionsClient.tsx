"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Loader2,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { formatPeriodLabel } from "@/lib/format";
import { exportToExcel, exportToPdf } from "@/lib/export";
import { useTrackerPeriodData } from "@/hooks/useTrackerPeriodData";
import { AppShell } from "@/components/AppShell";
import { PeriodBar } from "@/components/PeriodBar";
import { TransactionList } from "@/components/TransactionList";
import type {
  Category,
  TransactionType,
  TransactionWithCategory,
} from "@/types/database";

interface TransactionsClientProps {
  userId: string;
  userEmail: string;
  initialCategories: Category[];
}

export function TransactionsClient({
  userId,
  userEmail,
  initialCategories,
}: TransactionsClientProps) {
  const {
    period,
    setPeriod,
    referenceDate,
    setReferenceDate,
    categories,
    transactions,
    loading,
    fetchCategories,
    fetchTransactions,
    deleteTransaction,
    totalIncome,
    totalExpense,
    netBalance,
  } = useTrackerPeriodData(userId, initialCategories);

  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<TransactionWithCategory | null>(
    null
  );
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const catMap = new Map(categories.map((c) => [c.id, c]));
    return transactions.filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (!q) return true;
      const catName = tx.category?.name?.toLowerCase() ?? "";
      const parentName = tx.category?.parent_id
        ? catMap.get(tx.category.parent_id)?.name?.toLowerCase() ?? ""
        : "";
      const note = tx.note?.toLowerCase() ?? "";
      return catName.includes(q) || parentName.includes(q) || note.includes(q);
    });
  }, [transactions, categories, typeFilter, searchQuery]);

  return (
    <AppShell
      userId={userId}
      userEmail={userEmail}
      categories={categories}
      isTxModalOpen={isTxModalOpen}
      editingTx={editingTx}
      isCatModalOpen={isCatModalOpen}
      onOpenNewTx={() => {
        setEditingTx(null);
        setIsTxModalOpen(true);
      }}
      onCloseTxModal={() => {
        setIsTxModalOpen(false);
        setEditingTx(null);
      }}
      onOpenCatModal={() => setIsCatModalOpen(true)}
      onCloseCatModal={() => setIsCatModalOpen(false)}
      onTxSaved={fetchTransactions}
      onCategoriesUpdated={() => {
        fetchCategories();
        fetchTransactions();
      }}
    >
      <PeriodBar
        period={period}
        referenceDate={referenceDate}
        onPeriodChange={setPeriod}
        onDateChange={setReferenceDate}
      />

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Riwayat Transaksi ({filteredTransactions.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tercatat lengkap dengan tanggal dan jam spesifik
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari catatan / kategori..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as "all" | TransactionType)
              }
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">Semua Tipe</option>
              <option value="expense">Pengeluaran</option>
              <option value="income">Pemasukan</option>
            </select>

            <button
              type="button"
              disabled={filteredTransactions.length === 0}
              onClick={() =>
                exportToExcel({
                  transactions: filteredTransactions,
                  categories,
                  periodLabel: formatPeriodLabel(period, referenceDate),
                  userEmail,
                  totalIncome,
                  totalExpense,
                  netBalance,
                })
              }
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:border-emerald-300 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
              title="Export ke Excel (.xlsx)"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
              Excel
            </button>

            <button
              type="button"
              disabled={filteredTransactions.length === 0}
              onClick={() =>
                exportToPdf({
                  transactions: filteredTransactions,
                  categories,
                  periodLabel: formatPeriodLabel(period, referenceDate),
                  userEmail,
                  totalIncome,
                  totalExpense,
                  netBalance,
                })
              }
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:border-rose-300 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
              title="Export ke PDF (.pdf)"
            >
              <FileText className="h-3.5 w-3.5 text-rose-600" />
              PDF
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Memuat transaksi...
          </div>
        ) : (
          <TransactionList
            transactions={filteredTransactions}
            categories={categories}
            onEdit={(tx) => {
              setEditingTx(tx);
              setIsTxModalOpen(true);
            }}
            onDelete={deleteTransaction}
          />
        )}
      </section>
    </AppShell>
  );
}
