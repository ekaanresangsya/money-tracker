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
}

export function DashboardClient({
  userId,
  userEmail,
  initialCategories,
  initialBudgets,
  initialPreferences,
  initialTransactions,
  initialMonthlyTransactions,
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
    monthlyTotalIncome,
    monthlyTotalExpense,
    monthlyNetBalance,
  } = useTrackerPeriodData(
    userId,
    initialCategories,
    initialPreferences.last_period,
    initialTransactions,
    initialMonthlyTransactions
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
          {/* Summary Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  Total Pemasukan
                </span>
                <div className="h-8 w-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-teal-700 dark:text-teal-400 mt-2 tabular-nums">
                {formatCurrency(totalIncome)}
              </p>
              {period !== "monthly" && (
                <p className="text-[11px] text-[var(--muted-foreground)] mt-1.5 tabular-nums">
                  Bulanan ({formatPeriodLabel("monthly", referenceDate)}):{" "}
                  <span className="font-semibold text-teal-700 dark:text-teal-400">
                    {formatCurrency(monthlyTotalIncome)}
                  </span>
                </p>
              )}
            </div>

            <div className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  Total Pengeluaran
                </span>
                <div className="h-8 w-8 rounded-lg bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center">
                  <TrendingDown className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-[var(--primary)] mt-2 tabular-nums">
                {formatCurrency(totalExpense)}
              </p>
              {period !== "monthly" && (
                <p className="text-[11px] text-[var(--muted-foreground)] mt-1.5 tabular-nums">
                  Bulanan ({formatPeriodLabel("monthly", referenceDate)}):{" "}
                  <span className="font-semibold text-[var(--primary)]">
                    {formatCurrency(monthlyTotalExpense)}
                  </span>
                </p>
              )}
            </div>

            <div className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  Selisih Bersih
                </span>
                <div className="h-8 w-8 rounded-lg bg-[var(--muted)] text-[var(--foreground)] flex items-center justify-center">
                  <Scale className="h-4 w-4" />
                </div>
              </div>
              <p
                className={`text-2xl font-bold mt-2 tabular-nums ${
                  netBalance >= 0
                    ? "text-[var(--foreground)]"
                    : "text-[var(--primary)]"
                }`}
              >
                {formatCurrency(netBalance)}
              </p>
              {period !== "monthly" && (
                <p className="text-[11px] text-[var(--muted-foreground)] mt-1.5 tabular-nums">
                  Bulanan ({formatPeriodLabel("monthly", referenceDate)}):{" "}
                  <span
                    className={`font-semibold ${
                      monthlyNetBalance >= 0
                        ? "text-teal-700 dark:text-teal-400"
                        : "text-[var(--primary)]"
                    }`}
                  >
                    {formatCurrency(monthlyNetBalance)}
                  </span>
                </p>
              )}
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
