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
    <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#191b18] border border-[#e6e2d8] dark:border-zinc-800 rounded-xl p-3">
      <div className="inline-flex rounded-lg bg-[#f2efe8] dark:bg-zinc-900 p-1 self-start">
        {PERIOD_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onPeriodChange(opt.value)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
              period === opt.value
                ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              onDateChange(shiftReferenceDate(period, referenceDate, -1))
            }
            className="p-1.5 rounded-lg border border-[#e6e2d8] dark:border-zinc-800 hover:bg-[#f2efe8] dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 cursor-pointer"
            title="Periode sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs sm:text-sm font-semibold text-zinc-800 dark:text-zinc-200 min-w-[155px] text-center">
            {formatPeriodLabel(period, referenceDate)}
          </span>
          <button
            type="button"
            onClick={() =>
              onDateChange(shiftReferenceDate(period, referenceDate, 1))
            }
            className="p-1.5 rounded-lg border border-[#e6e2d8] dark:border-zinc-800 hover:bg-[#f2efe8] dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 cursor-pointer"
            title="Periode berikutnya"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => onDateChange(new Date())}
          className="px-2.5 py-1.5 rounded-lg border border-[#e6e2d8] dark:border-zinc-800 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-[#f2efe8] dark:hover:bg-zinc-800 cursor-pointer"
        >
          Hari Ini
        </button>
      </div>
    </section>
  );
}
