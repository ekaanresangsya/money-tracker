"use client";

import { useState } from "react";
import { DayPicker } from "react-day-picker";
import { id as idLocale } from "date-fns/locale/id";
import { Calendar as CalendarIcon, Clock, ChevronDown } from "lucide-react";

const HOURS_24 = Array.from({ length: 24 }, (_, i) =>
  String(i).padStart(2, "0")
);
const MINUTES_60 = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0")
);

interface DateTimePickerProps {
  value: Date;
  onChange: (next: Date) => void;
}

export function DateTimePicker({ value, onChange }: DateTimePickerProps) {
  const [open, setOpen] = useState(false);

  const pad = (n: number) => String(n).padStart(2, "0");
  const hourStr = pad(value.getHours());
  const minuteStr = pad(value.getMinutes());

  const formattedDisplay = new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(value);

  function handleDaySelect(day: Date | undefined) {
    if (!day) return;
    const next = new Date(day);
    next.setHours(value.getHours(), value.getMinutes(), 0, 0);
    onChange(next);
  }

  function handleHourChange(h: string) {
    const next = new Date(value);
    next.setHours(Number(h), value.getMinutes(), 0, 0);
    onChange(next);
  }

  function handleMinuteChange(m: string) {
    const next = new Date(value);
    next.setHours(value.getHours(), Number(m), 0, 0);
    onChange(next);
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm flex items-center justify-between gap-2 hover:bg-[var(--muted)]/50 transition cursor-pointer"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <CalendarIcon className="h-4 w-4 text-[var(--primary)] shrink-0" />
          <span className="truncate font-medium tabular-nums">
            {formattedDisplay}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 text-[var(--muted-foreground)] transition-transform shrink-0 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="mt-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 space-y-3">
          <DayPicker
            mode="single"
            selected={value}
            onSelect={handleDaySelect}
            locale={idLocale}
            showOutsideDays
            classNames={{
              root: "w-full",
              months: "relative",
              month: "space-y-2",
              month_caption:
                "flex items-center justify-center h-8 text-xs font-semibold capitalize",
              nav: "flex items-center justify-between absolute inset-x-0 top-0 h-8",
              button_previous:
                "p-1.5 rounded-lg hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer",
              button_next:
                "p-1.5 rounded-lg hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer",
              month_grid: "w-full border-collapse",
              weekdays: "grid grid-cols-7 mb-1",
              weekday:
                "text-[11px] font-medium text-[var(--muted-foreground)] text-center py-1",
              week: "grid grid-cols-7",
              day: "flex items-center justify-center p-0.5",
              day_button:
                "h-8 w-8 rounded-lg text-xs font-medium hover:bg-[var(--muted)] transition cursor-pointer flex items-center justify-center tabular-nums",
              selected:
                "[&>button]:bg-[var(--primary)] [&>button]:text-[var(--primary-foreground)] [&>button]:font-semibold",
              today: "[&>button]:ring-1 [&>button]:ring-[var(--primary)]",
              outside: "opacity-35",
            }}
          />

          <div className="pt-2.5 border-t border-[var(--border)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
              <Clock className="h-3.5 w-3.5" />
              <span>Jam (24j)</span>
            </div>

            <div className="flex items-center gap-1.5">
              <select
                value={hourStr}
                onChange={(e) => handleHourChange(e.target.value)}
                aria-label="Jam (24 jam)"
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              >
                {HOURS_24.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
              <span className="text-xs font-bold">:</span>
              <select
                value={minuteStr}
                onChange={(e) => handleMinuteChange(e.target.value)}
                aria-label="Menit"
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              >
                {MINUTES_60.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => onChange(new Date())}
                className="ml-1 px-2.5 py-1.5 rounded-lg bg-[var(--muted)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] text-[11px] font-medium transition cursor-pointer"
              >
                Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
