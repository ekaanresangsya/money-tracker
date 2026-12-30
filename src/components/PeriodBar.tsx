"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatPeriodLabel, shiftReferenceDate } from "@/lib/format";
import type { PeriodFilter } from "@/types/database";

const PERIOD_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: "daily", label: "Harian" },
  { value: "weekly", label: "Mingguan" },
  { value: "monthly", label: "Bulanan" },
  { value: "yearly", label: "Tahunan" },
];

interface PeriodBarProps {
  period: PeriodFilter;
  referenceDate: Date;
  onPeriodChange: (period: PeriodFilter) => void;
  onDateChange: (nextDate: Date) => void;
}

export function PeriodBar({
  period,
  referenceDate,
  onPeriodChange,
  onDateChange,
}: PeriodBarProps) {
  return (
    <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
      <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 self-start">
        {PERIOD_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onPeriodChange(opt.value)}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
              period === opt.value
                ? "bg-white dark:bg-slate-900 text-emerald-600 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() =>
            onDateChange(shiftReferenceDate(period, referenceDate, -1))
          }
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
          title="Periode sebelumnya"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 min-w-[170px] text-center">
          {formatPeriodLabel(period, referenceDate)}
        </span>
        <button
          type="button"
          onClick={() =>
            onDateChange(shiftReferenceDate(period, referenceDate, 1))
          }
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
          title="Periode berikutnya"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDateChange(new Date())}
          className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          Hari Ini
        </button>
      </div>
    </section>
  );
}
