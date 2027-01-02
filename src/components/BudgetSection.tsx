"use client";

import { SlidersHorizontal, AlertTriangle, CheckCircle2, Wallet } from "lucide-react";
import { formatCurrency, formatPeriodLabel } from "@/lib/format";
import { CategoryIcon } from "@/components/CategoryIcon";
import type {
  Category,
  CategoryBudget,
  TransactionWithCategory,
} from "@/types/database";

interface BudgetSectionProps {
  categories: Category[];
  budgets: CategoryBudget[];
  monthlyTransactions: TransactionWithCategory[];
  monthlyTotalExpense: number;
  overallMonthlyLimit: number | null;
  referenceDate: Date;
  onOpenManage: () => void;
}

function BudgetProgressRow({
  label,
  dotColor,
  icon,
  spent,
  limit,
  highlight = false,
}: {
  label: string;
  dotColor?: string;
  icon?: string;
  spent: number;
  limit: number;
  highlight?: boolean;
}) {
  const ratio = limit > 0 ? (spent / limit) * 100 : 0;
  const clampedPct = Math.min(ratio, 100);
  const isOver = ratio >= 100;
  const isNear = ratio >= 80 && ratio < 100;

  const barColor = isOver
    ? "bg-red-600 dark:bg-red-500"
    : isNear
    ? "bg-amber-500"
    : "bg-teal-600 dark:bg-teal-500";

  const statusColor = isOver
    ? "text-red-600 dark:text-red-400"
    : isNear
    ? "text-amber-600 dark:text-amber-400"
    : "text-teal-700 dark:text-teal-400";

  return (
    <div
      className={
        highlight
          ? "rounded-xl bg-[var(--muted)]/55 border border-[var(--border)] p-3.5 space-y-2"
          : "space-y-1.5"
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 text-xs">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          {dotColor ? (
            <span
              className="h-5 w-5 rounded-md flex items-center justify-center text-white shrink-0"
              style={{ backgroundColor: dotColor }}
            >
              <CategoryIcon
                icon={icon}
                categoryName={label}
                className="h-3 w-3"
              />
            </span>
          ) : (
            <Wallet className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
          )}
          <span className="font-semibold break-words">{label}</span>
          {isOver ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-red-500/12 text-red-600 dark:text-red-400 shrink-0">
              <AlertTriangle className="h-3 w-3" />
              Melebihi batas
            </span>
          ) : isNear ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/12 text-amber-700 dark:text-amber-400 shrink-0">
              Mendekati batas
            </span>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium text-teal-700 dark:text-teal-400 shrink-0">
              <CheckCircle2 className="h-3 w-3" />
              Aman
            </span>
          )}
        </div>

        <div className="text-left sm:text-right shrink-0 tabular-nums">
          <span className={`font-semibold ${statusColor}`}>
            {formatCurrency(spent)}
          </span>
          <span className="text-[var(--muted-foreground)]">
            {" "}
            / {formatCurrency(limit)} ({ratio.toFixed(0)}%)
          </span>
        </div>
      </div>

      <div
        className={`${
          highlight ? "h-2.5" : "h-2"
        } w-full rounded-full bg-[var(--muted)] overflow-hidden`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clampedPct}%` }}
        />
      </div>

      {highlight && (
        <p className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
          {limit - spent >= 0 ? (
            <>
              Sisa anggaran bulan ini:{" "}
              <span className="font-semibold text-teal-700 dark:text-teal-400">
                {formatCurrency(limit - spent)}
              </span>
            </>
          ) : (
            <>
              Melebihi anggaran sebesar{" "}
              <span className="font-semibold text-red-600 dark:text-red-400">
                {formatCurrency(spent - limit)}
              </span>
            </>
          )}
        </p>
      )}
    </div>
  );
}

export function BudgetSection({
  categories,
  budgets,
  monthlyTransactions,
  monthlyTotalExpense,
  overallMonthlyLimit,
  referenceDate,
  onOpenManage,
}: BudgetSectionProps) {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const spentByRoot = new Map<string, number>();
  for (const tx of monthlyTransactions) {
    if (tx.type !== "expense" || !tx.category_id) continue;
    const cat = categoryMap.get(tx.category_id);
    const rootId = cat?.parent_id ?? tx.category_id;
    spentByRoot.set(rootId, (spentByRoot.get(rootId) ?? 0) + Number(tx.amount));
  }

  const budgetRows = budgets
    .map((b) => {
      const cat = categoryMap.get(b.category_id);
      if (!cat || cat.type !== "expense") return null;
      const spent = spentByRoot.get(cat.id) ?? 0;
      const limit = Number(b.monthly_limit);
      return {
        id: b.id,
        category: cat,
        spent,
        limit,
        ratio: limit > 0 ? (spent / limit) * 100 : 0,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null)
    .sort((a, b) => b.ratio - a.ratio);

  const hasOverall =
    overallMonthlyLimit !== null && Number(overallMonthlyLimit) > 0;
  const hasAny = hasOverall || budgetRows.length > 0;

  return (
    <section className="card-elevated rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-semibold">
            Anggaran Bulanan ({formatPeriodLabel("monthly", referenceDate)})
          </h3>
          <p className="text-xs text-[var(--muted-foreground)]">
            Pantau batas total pengeluaran dan anggaran tiap kategori bulan ini
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenManage}
          className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--muted)] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--primary)]" />
          Atur Anggaran
        </button>
      </div>

      {!hasAny ? (
        <div className="rounded-lg border border-dashed border-[var(--border)] p-6 text-center">
          <p className="text-xs font-medium">
            Belum ada batas anggaran yang diatur
          </p>
          <p className="text-[11px] text-[var(--muted-foreground)] mt-1">
            Klik &ldquo;Atur Anggaran&rdquo; untuk menetapkan batas total
            pengeluaran bulanan maupun per kategori.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {hasOverall && (
            <BudgetProgressRow
              label="Total Pengeluaran Bulanan (Semua Kategori)"
              spent={monthlyTotalExpense}
              limit={Number(overallMonthlyLimit)}
              highlight
            />
          )}

          {budgetRows.map((row) => (
            <BudgetProgressRow
              key={row.id}
              label={row.category.name}
              dotColor={row.category.color}
              icon={row.category.icon}
              spent={row.spent}
              limit={row.limit}
            />
          ))}
        </div>
      )}
    </section>
  );
}
