import type { PeriodFilter } from "@/types/database";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function toLocalDateTimeInputValue(value: Date | string = new Date()): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function getPeriodRange(
  period: PeriodFilter,
  referenceDate: Date,
  tzOffsetMinutes?: number
): { start: Date; end: Date } {
  if (tzOffsetMinutes !== undefined) {
    const offsetMs = tzOffsetMinutes * 60_000;
    const shifted = new Date(referenceDate.getTime() - offsetMs);
    const start = new Date(shifted.getTime());
    const end = new Date(shifted.getTime());

    if (period === "daily") {
      start.setUTCHours(0, 0, 0, 0);
      end.setUTCHours(23, 59, 59, 999);
    } else if (period === "weekly") {
      const day = start.getUTCDay();
      const diffToMonday = day === 0 ? -6 : 1 - day;
      start.setUTCDate(start.getUTCDate() + diffToMonday);
      start.setUTCHours(0, 0, 0, 0);

      end.setTime(start.getTime());
      end.setUTCDate(start.getUTCDate() + 6);
      end.setUTCHours(23, 59, 59, 999);
    } else if (period === "monthly") {
      start.setUTCDate(1);
      start.setUTCHours(0, 0, 0, 0);

      end.setUTCMonth(start.getUTCMonth() + 1, 0);
      end.setUTCHours(23, 59, 59, 999);
    } else {
      start.setUTCMonth(0, 1);
      start.setUTCHours(0, 0, 0, 0);
      end.setUTCMonth(11, 31);
      end.setUTCHours(23, 59, 59, 999);
    }

    return {
      start: new Date(start.getTime() + offsetMs),
      end: new Date(end.getTime() + offsetMs),
    };
  }

  const start = new Date(referenceDate);
  const end = new Date(referenceDate);

  if (period === "daily") {
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  if (period === "weekly") {
    const day = start.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    start.setDate(start.getDate() + diffToMonday);
    start.setHours(0, 0, 0, 0);

    end.setTime(start.getTime());
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  if (period === "monthly") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);

    end.setMonth(start.getMonth() + 1, 0);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  // yearly
  start.setMonth(0, 1);
  start.setHours(0, 0, 0, 0);
  end.setMonth(11, 31);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function shiftReferenceDate(
  period: PeriodFilter,
  referenceDate: Date,
  delta: number
): Date {
  const next = new Date(referenceDate);
  if (period === "daily") {
    next.setDate(next.getDate() + delta);
  } else if (period === "weekly") {
    next.setDate(next.getDate() + delta * 7);
  } else if (period === "monthly") {
    next.setMonth(next.getMonth() + delta);
  } else {
    next.setFullYear(next.getFullYear() + delta);
  }
  return next;
}

export function formatPeriodLabel(
  period: PeriodFilter,
  referenceDate: Date
): string {
  if (period === "daily") {
    return new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(referenceDate);
  }

  if (period === "weekly") {
    const { start, end } = getPeriodRange("weekly", referenceDate);
    const fmt = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
    });
    return `${fmt.format(start)} – ${fmt.format(end)} ${end.getFullYear()}`;
  }

  if (period === "monthly") {
    return new Intl.DateTimeFormat("id-ID", {
      month: "long",
      year: "numeric",
    }).format(referenceDate);
  }

  return `Tahun ${referenceDate.getFullYear()}`;
}
