"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getPeriodRange } from "@/lib/format";
import type {
  Category,
  PeriodFilter,
  TransactionWithCategory,
} from "@/types/database";

export function useTrackerPeriodData(
  _userId: string,
  initialCategories: Category[],
  initialPeriod: PeriodFilter = "monthly"
) {
  const [periodState, setPeriodState] = useState<PeriodFilter>(initialPeriod);
  const [referenceDateState, setReferenceDateState] = useState<Date>(
    () => new Date()
  );
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>(
    []
  );
  const [monthlyTransactions, setMonthlyTransactions] = useState<
    TransactionWithCategory[]
  >([]);
  const [loading, setLoading] = useState(true);

  const period = periodState;
  const referenceDate = referenceDateState;

  const setPeriod = useCallback((next: PeriodFilter) => {
    setLoading(true);
    setPeriodState(next);
    fetch("/api/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ last_period: next }),
    }).catch(() => {
      // Ignore network error for background preference sync
    });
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

    if (period === "monthly") {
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
  }, [period, referenceDate]);

  useEffect(() => {
    let active = true;
    const { start, end } = getPeriodRange(period, referenceDate);
    const params = new URLSearchParams({
      start: start.toISOString(),
      end: end.toISOString(),
    });

    if (period === "monthly") {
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
  }, [period, referenceDate]);

  const deleteTransaction = useCallback(async (id: string) => {
    const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      setMonthlyTransactions((prev) => prev.filter((tx) => tx.id !== id));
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
    categories,
    transactions,
    loading,
    fetchCategories,
    fetchTransactions,
    deleteTransaction,
    ...totals,
  };
}
