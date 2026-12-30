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
          {/* Editorial Net Balance Hero Card */}
          <section className="rounded-xl bg-zinc-900 dark:bg-[#191b18] text-white border border-zinc-800 overflow-hidden">
            <div className="p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider font-medium text-zinc-400">
                  Selisih Bersih Periode
                </span>
                <div className="h-8 w-8 rounded-lg bg-white/10 text-zinc-200 flex items-center justify-center">
                  <Scale className="h-4 w-4" />
                </div>
              </div>
              <p
                className={`text-3xl sm:text-4xl font-bold mt-2 tracking-tight tabular-nums ${
                  netBalance >= 0 ? "text-white" : "text-orange-400"
                }`}
              >
                {formatCurrency(netBalance)}
              </p>
            </div>

            <div className="grid grid-cols-2 border-t border-white/10 bg-white/[0.03] divide-x divide-white/10">
              <div className="p-4 sm:px-7">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <TrendingUp className="h-3.5 w-3.5 text-teal-400" />
                  <span>Pemasukan</span>
                </div>
                <p className="text-base sm:text-lg font-semibold text-teal-300 mt-1 tabular-nums">
                  {formatCurrency(totalIncome)}
                </p>
              </div>
              <div className="p-4 sm:px-7">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <TrendingDown className="h-3.5 w-3.5 text-orange-400" />
                  <span>Pengeluaran</span>
                </div>
                <p className="text-base sm:text-lg font-semibold text-orange-300 mt-1 tabular-nums">
                  {formatCurrency(totalExpense)}
                </p>
              </div>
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
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
        >
          Lihat daftar transaksi ({transactions.length})
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </AppShell>
  );
}
