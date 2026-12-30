"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  FileSpreadsheet,
  FileText,
  ChevronDown,
  Check,
  Filter,
} from "lucide-react";
import { formatPeriodLabel } from "@/lib/format";
import { exportToExcel, exportToPdf } from "@/lib/export";
import { useTrackerPeriodData } from "@/hooks/useTrackerPeriodData";
import { AppShell } from "@/components/AppShell";
import { PeriodBar } from "@/components/PeriodBar";
import { TransactionList } from "@/components/TransactionList";
import { TransactionsListSkeleton } from "@/components/Skeletons";
import type {
  Category,
  TransactionType,
  TransactionWithCategory,
  UserPreferences,
} from "@/types/database";

interface TransactionsClientProps {
  userId: string;
  userEmail: string;
  initialCategories: Category[];
  initialPreferences: UserPreferences;
  initialTransactions?: TransactionWithCategory[];
  initialMonthlyTransactions?: TransactionWithCategory[];
}

export function TransactionsClient({
  userId,
  userEmail,
  initialCategories,
  initialPreferences,
  initialTransactions,
  initialMonthlyTransactions,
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
  } = useTrackerPeriodData(
    userId,
    initialCategories,
    initialPreferences.last_period,
    initialTransactions,
    initialMonthlyTransactions
  );

  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<TransactionWithCategory | null>(
    null
  );
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);

  useEffect(() => {
    if (!filterOpen) return;
    function handleOutside(e: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setFilterOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [filterOpen]);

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
      preferences={initialPreferences}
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

      <section className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-semibold">
              Riwayat Transaksi ({filteredTransactions.length})
            </h2>
            <p className="text-xs text-[var(--muted-foreground)]">
              Tercatat lengkap dengan tanggal dan jam spesifik
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari catatan / kategori..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>

            <div className="relative" ref={filterRef}>
              <button
                type="button"
                onClick={() => setFilterOpen((prev) => !prev)}
                aria-expanded={filterOpen}
                aria-haspopup="listbox"
                className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--muted)] text-xs font-medium flex items-center gap-2 transition cursor-pointer"
              >
                <Filter className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                <span
                  className={
                    typeFilter === "expense"
                      ? "text-[var(--primary)] font-semibold"
                      : typeFilter === "income"
                      ? "text-teal-600 dark:text-teal-400 font-semibold"
                      : ""
                  }
                >
                  {typeFilter === "all"
                    ? "Semua Tipe"
                    : typeFilter === "expense"
                    ? "Pengeluaran"
                    : "Pemasukan"}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[var(--muted-foreground)] transition-transform ${
                    filterOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {filterOpen && (
                <div
                  role="listbox"
                  className="absolute right-0 mt-1.5 w-44 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-lg py-1 z-30"
                >
                  {(
                    [
                      {
                        value: "all",
                        label: "Semua Tipe",
                        dotClass: "bg-[var(--muted-foreground)]",
                      },
                      {
                        value: "expense",
                        label: "Pengeluaran",
                        dotClass: "bg-[var(--primary)]",
                      },
                      {
                        value: "income",
                        label: "Pemasukan",
                        dotClass: "bg-teal-600 dark:bg-teal-400",
                      },
                    ] as const
                  ).map((opt) => {
                    const selected = typeFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setTypeFilter(opt.value);
                          setFilterOpen(false);
                        }}
                        className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-[var(--muted)] transition cursor-pointer ${
                          selected ? "font-semibold" : ""
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full ${opt.dotClass}`}
                          />
                          <span>{opt.label}</span>
                        </span>
                        {selected && (
                          <Check className="h-3.5 w-3.5 text-[var(--primary)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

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
              className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-xs font-medium disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
              title="Export ke Excel (.xlsx)"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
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
              className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-xs font-medium disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
              title="Export ke PDF (.pdf)"
            >
              <FileText className="h-3.5 w-3.5 text-[var(--primary)]" />
              PDF
            </button>
          </div>
        </div>

        {loading ? (
          <TransactionsListSkeleton />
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
