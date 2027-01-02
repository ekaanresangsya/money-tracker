"use client";

import { useEffect, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import { id as idLocale } from "date-fns/locale/id";
import { Calendar as CalendarIcon, Clock, ChevronDown } from "lucide-react";

const HOURS_24 = Array.from({ length: 24 }, (_, i) =>
  String(i).padStart(2, "0")
);
const MINUTES_60 = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0")
);

interface TimeUnitDropdownProps {
  value: string;
  options: string[];
  label: string;
  onChange: (next: string) => void;
}

function TimeUnitDropdown({
  value,
  options,
  label,
  onChange,
}: TimeUnitDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const selectedEl = listRef.current?.querySelector<HTMLButtonElement>(
      `[data-value="${value}"]`
    );
    selectedEl?.scrollIntoView({ block: "center" });

    function handlePointerDown(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, value]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={label}
        aria-expanded={open}
        className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)]/60 text-xs font-semibold tabular-nums flex items-center gap-1 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition cursor-pointer"
      >
        <span>{value}</span>
        <ChevronDown
          className={`h-3 w-3 text-[var(--muted-foreground)] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          ref={listRef}
          role="listbox"
          aria-label={label}
          className="absolute bottom-full left-0 mb-1.5 z-50 w-16 max-h-48 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xl p-1 space-y-0.5"
        >
          {options.map((opt) => {
            const active = opt === value;
            return (
              <button
                key={opt}
                type="button"
                role="option"
                aria-selected={active}
                data-value={opt}
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={`w-full px-2 py-1.5 rounded-lg text-xs font-semibold tabular-nums text-center transition cursor-pointer ${
                  active
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                    : "text-[var(--foreground)] hover:bg-[var(--muted)]"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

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
              <TimeUnitDropdown
                value={hourStr}
                options={HOURS_24}
                label="Jam (24 jam)"
                onChange={handleHourChange}
              />
              <span className="text-xs font-bold">:</span>
              <TimeUnitDropdown
                value={minuteStr}
                options={MINUTES_60}
                label="Menit"
                onChange={handleMinuteChange}
              />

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
