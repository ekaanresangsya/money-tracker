"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  Scale,
  ArrowRight,
} from "lucide-react";
import { formatCurrency, formatPeriodLabel } from "@/lib/format";
import {
  getDemoBudgets,
  getDemoPreferences,
  isDemoUser,
} from "@/lib/demo-store";
import { useTrackerPeriodData } from "@/hooks/useTrackerPeriodData";
import { AppShell } from "@/components/AppShell";
import { PeriodBar } from "@/components/PeriodBar";
import { OverviewCharts } from "@/components/OverviewCharts";
import { BudgetSection } from "@/components/BudgetSection";
import { BudgetModal } from "@/components/BudgetModal";
import {
  SummaryCardsSkeleton,
  ChartsSkeleton,
} from "@/components/Skeletons";
import type {
  Category,
  CategoryBudget,
  TransactionWithCategory,
  UserPreferences,
} from "@/types/database";

interface DashboardClientProps {
  userId: string;
  userEmail: string;
  initialCategories: Category[];
  initialBudgets: CategoryBudget[];
  initialPreferences: UserPreferences;
  initialTransactions?: TransactionWithCategory[];
  initialMonthlyTransactions?: TransactionWithCategory[];
  initialCarryOver?: number;
  initialMonthlyCarryOver?: number;
}

export function DashboardClient({
  userId,
  userEmail,
  initialCategories,
  initialBudgets,
  initialPreferences,
  initialTransactions,
  initialMonthlyTransactions,
  initialCarryOver,
  initialMonthlyCarryOver,
}: DashboardClientProps) {
  const {
    period,
    setPeriod,
    referenceDate,
    setReferenceDate,
    categories,
    transactions,
    monthlyTransactions,
    loading,
    fetchCategories,
    fetchTransactions,
    totalIncome,
    totalExpense,
    netBalance,
    carryOverBalance,
    cumulativeBalance,
    monthlyTotalIncome,
    monthlyTotalExpense,
    monthlyCumulativeBalance,
  } = useTrackerPeriodData(
    userId,
    initialCategories,
    initialPreferences.last_period,
    initialTransactions,
    initialMonthlyTransactions,
    initialCarryOver,
    initialMonthlyCarryOver
  );

  const [budgets, setBudgets] = useState<CategoryBudget[]>(() =>
    isDemoUser(userId) ? getDemoBudgets() : initialBudgets
  );
  const [overallLimit, setOverallLimit] = useState<number | null>(() =>
    isDemoUser(userId)
      ? getDemoPreferences().monthly_budget_limit
      : initialPreferences.monthly_budget_limit
  );
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);

  const fetchBudgets = useCallback(async () => {
    if (isDemoUser(userId)) {
      setBudgets(getDemoBudgets());
      return;
    }
    const res = await fetch("/api/budgets", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json.data) {
        setBudgets(json.data as CategoryBudget[]);
      }
    }
  }, [userId]);

  return (
    <AppShell
      userId={userId}
      userEmail={userEmail}
      categories={categories}
      preferences={initialPreferences}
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
          {/* Summary Cards: Hero Net Balance + Side-by-side Income & Expense */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4">
            {/* Hero Card: Saldo Bersih (termasuk carry-over periode sebelumnya) */}
            <div className="lg:col-span-5 card-elevated relative overflow-hidden rounded-2xl p-5 flex flex-col justify-between">
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-[var(--primary)]/[0.08]" />
              <div className="relative flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center">
                    <Scale className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                    Selisih Bersih
                  </span>
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    cumulativeBalance >= 0
                      ? "bg-teal-500/12 text-teal-700 dark:text-teal-400"
                      : "bg-[var(--primary)]/12 text-[var(--primary)]"
                  }`}
                >
                  {cumulativeBalance >= 0 ? "Surplus" : "Defisit"}
                </span>
              </div>

              <div className="mt-4">
                <p
                  className={`text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums ${
                    cumulativeBalance >= 0
                      ? "text-[var(--foreground)]"
                      : "text-[var(--primary)]"
                  }`}
                >
                  {formatCurrency(cumulativeBalance)}
                </p>
                {carryOverBalance !== 0 ? (
                  <p className="text-[11px] text-[var(--muted-foreground)] mt-1.5 tabular-nums">
                    Saldo periode lalu:{" "}
                    <span
                      className={`font-semibold ${
                        carryOverBalance >= 0
                          ? "text-teal-700 dark:text-teal-400"
                          : "text-[var(--primary)]"
                      }`}
                    >
                      {formatCurrency(carryOverBalance)}
                    </span>{" "}
                    · Periode ini:{" "}
                    <span
                      className={`font-semibold ${
                        netBalance >= 0
                          ? "text-teal-700 dark:text-teal-400"
                          : "text-[var(--primary)]"
                      }`}
                    >
                      {netBalance >= 0 ? "+" : ""}
                      {formatCurrency(netBalance)}
                    </span>
                  </p>
                ) : (
                  <p className="text-[11px] text-[var(--muted-foreground)] mt-1.5">
                    {transactions.length} transaksi tercatat pada periode ini
                  </p>
                )}
              </div>

              {period !== "monthly" && (
                <div className="mt-4 pt-3 border-t border-[var(--border)]/70 flex items-center justify-between text-[11px] tabular-nums">
                  <span className="text-[var(--muted-foreground)]">
                    Bulanan ({formatPeriodLabel("monthly", referenceDate)})
                  </span>
                  <span
                    className={`font-semibold ${
                      monthlyCumulativeBalance >= 0
                        ? "text-teal-700 dark:text-teal-400"
                        : "text-[var(--primary)]"
                    }`}
                  >
                    {formatCurrency(monthlyCumulativeBalance)}
                  </span>
                </div>
              )}
            </div>

            {/* Side-by-side Income & Expense */}
            <div className="lg:col-span-7 grid grid-cols-2 gap-3.5 sm:gap-4">
              <div className="card-elevated rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--muted-foreground)]">
                    Pemasukan
                  </span>
                  <div className="h-8 w-8 rounded-xl bg-teal-500/12 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-lg sm:text-2xl font-bold tracking-tight text-teal-700 dark:text-teal-400 tabular-nums break-words">
                    {formatCurrency(totalIncome)}
                  </p>
                  {period !== "monthly" && (
                    <p className="text-[11px] text-[var(--muted-foreground)] mt-2 pt-2 border-t border-[var(--border)]/60 tabular-nums">
                      Bulan ini:{" "}
                      <span className="font-semibold text-teal-700 dark:text-teal-400">
                        {formatCurrency(monthlyTotalIncome)}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div className="card-elevated rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--muted-foreground)]">
                    Pengeluaran
                  </span>
                  <div className="h-8 w-8 rounded-xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center shrink-0">
                    <TrendingDown className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-lg sm:text-2xl font-bold tracking-tight text-[var(--primary)] tabular-nums break-words">
                    {formatCurrency(totalExpense)}
                  </p>
                  {period !== "monthly" && (
                    <p className="text-[11px] text-[var(--muted-foreground)] mt-2 pt-2 border-t border-[var(--border)]/60 tabular-nums">
                      Bulan ini:{" "}
                      <span className="font-semibold text-[var(--primary)]">
                        {formatCurrency(monthlyTotalExpense)}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Budgets */}
          <BudgetSection
            categories={categories}
            budgets={budgets}
            monthlyTransactions={monthlyTransactions}
            monthlyTotalExpense={monthlyTotalExpense}
            overallMonthlyLimit={overallLimit}
            referenceDate={referenceDate}
            onOpenManage={() => setIsBudgetModalOpen(true)}
          />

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

      {isBudgetModalOpen && (
        <BudgetModal
          isOpen={isBudgetModalOpen}
          onClose={() => setIsBudgetModalOpen(false)}
          onSaved={fetchBudgets}
          onOverallSaved={setOverallLimit}
          categories={categories}
          budgets={budgets}
          overallMonthlyLimit={overallLimit}
          userId={userId}
        />
      )}

      {/* Quick link to Transactions page */}
      <div className="flex justify-end">
        <Link
          href={isDemoUser(userId) ? "/demo/transactions" : "/transactions"}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:opacity-80"
        >
          Lihat daftar transaksi ({transactions.length})
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </AppShell>
  );
}
