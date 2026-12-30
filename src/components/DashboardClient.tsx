"use client";

import { useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  Scale,
  ArrowRight,
} from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { useTrackerPeriodData } from "@/hooks/useTrackerPeriodData";
import { AppShell } from "@/components/AppShell";
import { PeriodBar } from "@/components/PeriodBar";
import { OverviewCharts } from "@/components/OverviewCharts";
import {
  SummaryCardsSkeleton,
  ChartsSkeleton,
} from "@/components/Skeletons";
import type { Category } from "@/types/database";

interface DashboardClientProps {
  userId: string;
  userEmail: string;
  initialCategories: Category[];
}

export function DashboardClient({
  userId,
  userEmail,
  initialCategories,
}: DashboardClientProps) {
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
    totalIncome,
    totalExpense,
    netBalance,
  } = useTrackerPeriodData(userId, initialCategories);

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);

  return (
    <AppShell
      userId={userId}
      userEmail={userEmail}
      categories={categories}
      isTxModalOpen={isTxModalOpen}
      editingTx={null}
      isCatModalOpen={isCatModalOpen}
      onOpenNewTx={() => setIsTxModalOpen(true)}
      onCloseTxModal={() => setIsTxModalOpen(false)}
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

      {loading ? (
        <>
          <SummaryCardsSkeleton />
          <ChartsSkeleton />
        </>
      ) : (
        <>
          {/* Summary Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Pemasukan
                </span>
                <div className="h-8 w-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2 tabular-nums">
                {formatCurrency(totalIncome)}
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Pengeluaran
                </span>
                <div className="h-8 w-8 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center">
                  <TrendingDown className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-2 tabular-nums">
                {formatCurrency(totalExpense)}
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Selisih Bersih
                </span>
                <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center">
                  <Scale className="h-4 w-4" />
                </div>
              </div>
              <p
                className={`text-2xl font-bold mt-2 tabular-nums ${
                  netBalance >= 0
                    ? "text-slate-900 dark:text-white"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {formatCurrency(netBalance)}
              </p>
            </div>
          </section>

          {/* Charts */}
          <section>
            <OverviewCharts
              transactions={transactions}
              categories={categories}
              period={period}
              referenceDate={referenceDate}
            />
          </section>
        </>
      )}

      {/* Quick link to Transactions page */}
      <div className="flex justify-end">
        <Link
          href="/transactions"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
        >
          Lihat daftar transaksi ({transactions.length})
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </AppShell>
  );
}
