"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getPeriodRange } from "@/lib/format";
import {
  getDemoCategories,
  getDemoTransactions,
  isDemoUser,
  saveDemoPreferences,
  saveDemoTransactions,
} from "@/lib/demo-store";
import type {
  Category,
  PeriodFilter,
  TransactionWithCategory,
} from "@/types/database";

function filterByRange(
  rows: TransactionWithCategory[],
  start: Date,
  end: Date
): TransactionWithCategory[] {
  const s = start.getTime();
  const e = end.getTime();
  return rows
    .filter((tx) => {
      const t = new Date(tx.occurred_at).getTime();
      return t >= s && t <= e;
    })
    .sort(
      (a, b) =>
        new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime()
    );
}

function toLocalDayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

export function useTrackerPeriodData(
  userId: string,
  initialCategories: Category[],
  initialPeriod: PeriodFilter = "monthly",
  initialTransactions?: TransactionWithCategory[],
  initialMonthlyTransactions?: TransactionWithCategory[]
) {
  const isDemo = isDemoUser(userId);
  const hasServerPreload = !isDemo && initialTransactions !== undefined;

  const [periodState, setPeriodState] = useState<PeriodFilter>(initialPeriod);
  const [referenceDateState, setReferenceDateState] = useState<Date>(
    () => new Date()
  );
  const lastAutoTodayRef = useRef<string>(toLocalDayKey(new Date()));
  const [customRangeState, setCustomRangeState] = useState<{
    start: Date;
    end: Date;
  } | null>(null);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>(
    initialTransactions ?? []
  );
  const [monthlyTransactions, setMonthlyTransactions] = useState<
    TransactionWithCategory[]
  >(initialMonthlyTransactions ?? initialTransactions ?? []);
  const [loading, setLoading] = useState(!hasServerPreload);

  const period = periodState;
  const referenceDate = referenceDateState;

  const setPeriod = useCallback(
    (next: PeriodFilter) => {
      if (next === periodState) return;
      setLoading(true);
      setPeriodState(next);
      if (isDemo) {
        saveDemoPreferences({ last_period: next });
        return;
      }
      fetch("/api/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ last_period: next }),
      }).catch(() => {
        // Ignore network error for background preference sync
      });
    },
    [isDemo, periodState]
  );

  const setReferenceDate = useCallback((next: Date) => {
    setLoading(true);
    setReferenceDateState(next);
  }, []);

  const setCustomRange = useCallback(
    (range: { start: Date; end: Date } | null) => {
      if (range === null && customRangeState === null) return;
      setLoading(true);
      setCustomRangeState(range);
    },
    [customRangeState]
  );

  const fetchCategories = useCallback(async () => {
    if (isDemo) {
      setCategories(getDemoCategories());
      return;
    }
    const res = await fetch("/api/categories", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json.data) {
        setCategories(json.data as Category[]);
      }
    }
  }, [isDemo]);

  const fetchTransactions = useCallback(async () => {
    const activeRange = customRangeState
      ? {
          start: new Date(
            new Date(customRangeState.start).setHours(0, 0, 0, 0)
          ),
          end: new Date(
            new Date(customRangeState.end).setHours(23, 59, 59, 999)
          ),
        }
      : getPeriodRange(period, referenceDate);
    const { start, end } = activeRange;

    if (isDemo) {
      const all = getDemoTransactions();
      setCategories(getDemoCategories());
      setTransactions(filterByRange(all, start, end));
      const monthRange = getPeriodRange("monthly", referenceDate);
      setMonthlyTransactions(
        filterByRange(all, monthRange.start, monthRange.end)
      );
      setLoading(false);
      return;
    }

    const params = new URLSearchParams({
      start: start.toISOString(),
      end: end.toISOString(),
    });

    if (period === "monthly" && !customRangeState) {
      const res = await fetch(`/api/transactions?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          const rows = json.data as TransactionWithCategory[];
          setTransactions(rows);
          setMonthlyTransactions(rows);
        }
      }
    } else {
      const monthRange = getPeriodRange("monthly", referenceDate);
      const monthParams = new URLSearchParams({
        start: monthRange.start.toISOString(),
        end: monthRange.end.toISOString(),
      });
      const [periodRes, monthRes] = await Promise.all([
        fetch(`/api/transactions?${params.toString()}`, { cache: "no-store" }),
        fetch(`/api/transactions?${monthParams.toString()}`, {
          cache: "no-store",
        }),
      ]);
      if (periodRes.ok) {
        const json = await periodRes.json();
        if (json.data) {
          setTransactions(json.data as TransactionWithCategory[]);
        }
      }
      if (monthRes.ok) {
        const json = await monthRes.json();
        if (json.data) {
          setMonthlyTransactions(json.data as TransactionWithCategory[]);
        }
      }
    }
    setLoading(false);
  }, [customRangeState, isDemo, period, referenceDate]);

  useEffect(() => {
    let active = true;
    const activeRange = customRangeState
      ? {
          start: new Date(
            new Date(customRangeState.start).setHours(0, 0, 0, 0)
          ),
          end: new Date(
            new Date(customRangeState.end).setHours(23, 59, 59, 999)
          ),
        }
      : getPeriodRange(period, referenceDate);
    const { start, end } = activeRange;

    if (isDemo) {
      Promise.resolve().then(() => {
        if (!active) return;
        const all = getDemoTransactions();
        setCategories(getDemoCategories());
        setTransactions(filterByRange(all, start, end));
        const monthRange = getPeriodRange("monthly", referenceDate);
        setMonthlyTransactions(
          filterByRange(all, monthRange.start, monthRange.end)
        );
        setLoading(false);
      });
      return () => {
        active = false;
      };
    }

    const params = new URLSearchParams({
      start: start.toISOString(),
      end: end.toISOString(),
    });

    if (period === "monthly" && !customRangeState) {
      fetch(`/api/transactions?${params.toString()}`, { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (!active) return;
          if (json?.data) {
            const rows = json.data as TransactionWithCategory[];
            setTransactions(rows);
            setMonthlyTransactions(rows);
          }
          setLoading(false);
        })
        .catch(() => {
          if (active) setLoading(false);
        });
    } else {
      const monthRange = getPeriodRange("monthly", referenceDate);
      const monthParams = new URLSearchParams({
        start: monthRange.start.toISOString(),
        end: monthRange.end.toISOString(),
      });
      Promise.all([
        fetch(`/api/transactions?${params.toString()}`, {
          cache: "no-store",
        }).then((r) => (r.ok ? r.json() : null)),
        fetch(`/api/transactions?${monthParams.toString()}`, {
          cache: "no-store",
        }).then((r) => (r.ok ? r.json() : null)),
      ])
        .then(([periodJson, monthJson]) => {
          if (!active) return;
          if (periodJson?.data) {
            setTransactions(periodJson.data as TransactionWithCategory[]);
          }
          if (monthJson?.data) {
            setMonthlyTransactions(
              monthJson.data as TransactionWithCategory[]
            );
          }
          setLoading(false);
        })
        .catch(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [customRangeState, isDemo, period, referenceDate]);

  useEffect(() => {
    const syncTimezoneCookie = () => {
      const offset = String(new Date().getTimezoneOffset());
      document.cookie = `tz_offset=${offset}; path=/; max-age=31536000; SameSite=Lax`;
    };

    const syncDateOnResume = () => {
      if (document.visibilityState === "hidden") return;
      syncTimezoneCookie();
      const now = new Date();
      const nowKey = toLocalDayKey(now);
      if (nowKey === lastAutoTodayRef.current) return;

      const prevTodayKey = lastAutoTodayRef.current;
      lastAutoTodayRef.current = nowKey;
      setReferenceDateState((prev) =>
        toLocalDayKey(prev) === prevTodayKey ? now : prev
      );
    };

    syncTimezoneCookie();
    document.addEventListener("visibilitychange", syncDateOnResume);
    window.addEventListener("focus", syncDateOnResume);
    return () => {
      document.removeEventListener("visibilitychange", syncDateOnResume);
      window.removeEventListener("focus", syncDateOnResume);
    };
  }, []);

  const deleteTransaction = useCallback(
    async (id: string) => {
      if (isDemo) {
        const updated = getDemoTransactions().filter((tx) => tx.id !== id);
        saveDemoTransactions(updated);
        setTransactions((prev) => prev.filter((tx) => tx.id !== id));
        setMonthlyTransactions((prev) => prev.filter((tx) => tx.id !== id));
        return;
      }

      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (res.ok) {
        setTransactions((prev) => prev.filter((tx) => tx.id !== id));
        setMonthlyTransactions((prev) => prev.filter((tx) => tx.id !== id));
      }
    },
    [isDemo]
  );

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of transactions) {
      const amt = Number(tx.amount);
      if (tx.type === "income") income += amt;
      else expense += amt;
    }

    let monthlyIncome = 0;
    let monthlyExpense = 0;
    for (const tx of monthlyTransactions) {
      const amt = Number(tx.amount);
      if (tx.type === "income") monthlyIncome += amt;
      else monthlyExpense += amt;
    }

    return {
      totalIncome: income,
      totalExpense: expense,
      netBalance: income - expense,
      monthlyTotalIncome: monthlyIncome,
      monthlyTotalExpense: monthlyExpense,
      monthlyNetBalance: monthlyIncome - monthlyExpense,
    };
  }, [transactions, monthlyTransactions]);

  return {
    period,
    setPeriod,
    referenceDate,
    setReferenceDate,
    customRange: customRangeState,
    setCustomRange,
    categories,
    transactions,
    monthlyTransactions,
    loading,
    fetchCategories,
    fetchTransactions,
    deleteTransaction,
    ...totals,
  };
}
