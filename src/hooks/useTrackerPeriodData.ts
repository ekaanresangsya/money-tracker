"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getPeriodRange } from "@/lib/format";
import type {
  Category,
  PeriodFilter,
  TransactionWithCategory,
} from "@/types/database";

export function useTrackerPeriodData(
  userId: string,
  initialCategories: Category[]
) {
  const [period, setPeriod] = useState<PeriodFilter>("monthly");
  const [referenceDate, setReferenceDate] = useState<Date>(() => new Date());
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>(
    []
  );
  const [loading, setLoading] = useState(true);

  const fetchCategories = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("categories")
      .select("*")
      .eq("user_id", userId)
      .order("name", { ascending: true });

    if (data) {
      setCategories(data as Category[]);
    }
  }, [userId]);

  const fetchTransactions = useCallback(async () => {
    const supabase = createClient();
    const { start, end } = getPeriodRange(period, referenceDate);

    const { data, error } = await supabase
      .from("transactions")
      .select("*, category:categories(id, parent_id, name, color, icon, type)")
      .eq("user_id", userId)
      .gte("occurred_at", start.toISOString())
      .lte("occurred_at", end.toISOString())
      .order("occurred_at", { ascending: false });

    if (!error && data) {
      setTransactions(data as TransactionWithCategory[]);
    }
    setLoading(false);
  }, [period, referenceDate, userId]);

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    const { start, end } = getPeriodRange(period, referenceDate);

    supabase
      .from("transactions")
      .select("*, category:categories(id, parent_id, name, color, icon, type)")
      .eq("user_id", userId)
      .gte("occurred_at", start.toISOString())
      .lte("occurred_at", end.toISOString())
      .order("occurred_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data) {
          setTransactions(data as TransactionWithCategory[]);
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [period, referenceDate, userId]);

  const deleteTransaction = useCallback(
    async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase
        .from("transactions")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);

      if (!error) {
        setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      }
    },
    [userId]
  );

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
