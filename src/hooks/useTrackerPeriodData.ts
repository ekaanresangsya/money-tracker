"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { getPeriodRange } from "@/lib/format";
import type {
  Category,
  PeriodFilter,
  TransactionWithCategory,
} from "@/types/database";

const PERIOD_STORAGE_KEY = "money-tracker:period";
const PERIOD_CHANGE_EVENT = "money-tracker:period-change";
const VALID_PERIODS: PeriodFilter[] = ["daily", "weekly", "monthly", "yearly"];

function isPeriodFilter(value: string | null): value is PeriodFilter {
  return value !== null && (VALID_PERIODS as string[]).includes(value);
}

function subscribePeriod(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(PERIOD_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PERIOD_CHANGE_EVENT, callback);
  };
}

function getPeriodSnapshot(): PeriodFilter {
  try {
    const stored = window.localStorage.getItem(PERIOD_STORAGE_KEY);
    return isPeriodFilter(stored) ? stored : "monthly";
  } catch {
    return "monthly";
  }
}

function getServerPeriodSnapshot(): PeriodFilter {
  return "monthly";
}

export function useTrackerPeriodData(
  _userId: string,
  initialCategories: Category[]
) {
  const period = useSyncExternalStore(
    subscribePeriod,
    getPeriodSnapshot,
    getServerPeriodSnapshot
  );

  const [referenceDateState, setReferenceDateState] = useState<Date>(
    () => new Date()
  );
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>(
    []
  );
  const [loading, setLoading] = useState(true);

  const referenceDate = referenceDateState;

  const setPeriod = useCallback((next: PeriodFilter) => {
    setLoading(true);
    try {
      window.localStorage.setItem(PERIOD_STORAGE_KEY, next);
      window.dispatchEvent(new Event(PERIOD_CHANGE_EVENT));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const setReferenceDate = useCallback((next: Date) => {
    setLoading(true);
    setReferenceDateState(next);
  }, []);

  const fetchCategories = useCallback(async () => {
    const res = await fetch("/api/categories", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json.data) {
        setCategories(json.data as Category[]);
      }
    }
  }, []);

  const fetchTransactions = useCallback(async () => {
    const { start, end } = getPeriodRange(period, referenceDate);
    const params = new URLSearchParams({
      start: start.toISOString(),
      end: end.toISOString(),
    });

    const res = await fetch(`/api/transactions?${params.toString()}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      if (json.data) {
        setTransactions(json.data as TransactionWithCategory[]);
      }
    }
    setLoading(false);
  }, [period, referenceDate]);

  useEffect(() => {
    let active = true;
    const { start, end } = getPeriodRange(period, referenceDate);
    const params = new URLSearchParams({
      start: start.toISOString(),
      end: end.toISOString(),
    });

    fetch(`/api/transactions?${params.toString()}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active) return;
        if (json?.data) {
          setTransactions(json.data as TransactionWithCategory[]);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [period, referenceDate]);

  const deleteTransaction = useCallback(async (id: string) => {
    const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    }
  }, []);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of transactions) {
      const amt = Number(tx.amount);
      if (tx.type === "income") income += amt;
      else expense += amt;
    }
    return {
      totalIncome: income,
      totalExpense: expense,
      netBalance: income - expense,
    };
  }, [transactions]);

  return {
    period,
    setPeriod,
    referenceDate,
    setReferenceDate,
    categories,
    transactions,
    loading,
    fetchCategories,
    fetchTransactions,
    deleteTransaction,
    ...totals,
  };
}
