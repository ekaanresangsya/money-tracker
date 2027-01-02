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
    <section className="card-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl p-3">
      <div className="inline-flex rounded-xl bg-[var(--muted)]/80 p-1 self-start">
        {PERIOD_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onPeriodChange(opt.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
              period === opt.value
                ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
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
            className="p-1.5 rounded-xl border border-[var(--border)] hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition cursor-pointer"
            title="Periode sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs sm:text-sm font-semibold min-w-[155px] text-center tracking-tight">
            {formatPeriodLabel(period, referenceDate)}
          </span>
          <button
            type="button"
            onClick={() =>
              onDateChange(shiftReferenceDate(period, referenceDate, 1))
            }
            className="p-1.5 rounded-xl border border-[var(--border)] hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition cursor-pointer"
            title="Periode berikutnya"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => onDateChange(new Date())}
          className="px-3 py-1.5 rounded-xl border border-[var(--border)] text-xs font-medium text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition cursor-pointer"
        >
          Hari Ini
        </button>
      </div>
    </section>
  );
}
