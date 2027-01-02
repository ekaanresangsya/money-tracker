import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { DEMO_BUDGETS, DEMO_CATEGORIES, DEMO_USER_ID } from "@/lib/demo-data";
import { getPeriodRange } from "@/lib/format";
import type {
  Category,
  CategoryBudget,
  TransactionWithCategory,
  UserPreferences,
} from "@/types/database";

const DEFAULT_PREFERENCES: UserPreferences = {
  last_period: "monthly",
  theme_preset: "amber",
  color_mode: "system",
  monthly_budget_limit: null,
};

export function loadDemoTrackerData(): {
  userId: string;
  userEmail: string;
  isDemo: boolean;
  categories: Category[];
  budgets: CategoryBudget[];
  preferences: UserPreferences;
} {
  return {
    userId: DEMO_USER_ID,
    userEmail: "Mode Demo (Lokal)",
    isDemo: true,
    categories: DEMO_CATEGORIES,
    budgets: DEMO_BUDGETS,
    preferences: {
      ...DEFAULT_PREFERENCES,
      monthly_budget_limit: 3000000,
    },
  };
}

export async function loadTrackerPageData(): Promise<{
  userId: string;
  userEmail: string;
  isDemo: boolean;
  categories: Category[];
  budgets: CategoryBudget[];
  preferences: UserPreferences;
  initialTransactions?: TransactionWithCategory[];
  initialMonthlyTransactions?: TransactionWithCategory[];
  initialCarryOver?: number;
  initialMonthlyCarryOver?: number;
}> {
  await connection();
  const cookieStore = await cookies();
  const isDemoCookie = cookieStore.get("demo_mode")?.value === "1";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    if (isDemoCookie) {
      return {
        userId: DEMO_USER_ID,
        userEmail: "Mode Demo (Lokal)",
        isDemo: true,
        categories: DEMO_CATEGORIES,
        budgets: DEMO_BUDGETS,
        preferences: {
          ...DEFAULT_PREFERENCES,
          monthly_budget_limit: 3000000,
        },
      };
    }
    redirect("/login?reason=unauthenticated");
  }

  const [{ data: initialCategories }, { data: prefData }, { data: budgetData }] =
    await Promise.all([
      supabase
        .from("categories")
        .select("*")
        .eq("user_id", user.id)
        .order("name", { ascending: true }),
      supabase
        .from("user_preferences")
        .select("last_period, theme_preset, color_mode, monthly_budget_limit")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("category_budgets")
        .select("*")
        .eq("user_id", user.id),
    ]);

  let categories = initialCategories;

  if (!categories || categories.length === 0) {
    await supabase.rpc("seed_default_categories", { target_user_id: user.id });
    const refetched = await supabase
      .from("categories")
      .select("*")
      .eq("user_id", user.id)
      .order("name", { ascending: true });
    categories = refetched.data ?? [];
  }

  const preferences =
    (prefData as UserPreferences | null) ?? DEFAULT_PREFERENCES;
  const rawTzOffset = cookieStore.get("tz_offset")?.value;
  const parsedTzOffset =
    rawTzOffset !== undefined ? Number(rawTzOffset) : Number.NaN;
  const tzOffsetMinutes =
    Number.isInteger(parsedTzOffset) &&
    parsedTzOffset >= -840 &&
    parsedTzOffset <= 840
      ? parsedTzOffset
      : undefined;

  const now = new Date();
  const periodRange = getPeriodRange(
    preferences.last_period,
    now,
    tzOffsetMinutes
  );

  let initialTransactions: TransactionWithCategory[] = [];
  let initialMonthlyTransactions: TransactionWithCategory[] = [];
  let initialCarryOver = 0;
  let initialMonthlyCarryOver = 0;

  const sumNet = (rows: { type: string; amount: number }[] | null) => {
    let total = 0;
    for (const row of rows ?? []) {
      const amt = Number(row.amount);
      total += row.type === "income" ? amt : -amt;
    }
    return total;
  };

  if (preferences.last_period === "monthly") {
    const [{ data: txData }, { data: prevRows }] = await Promise.all([
      supabase
        .from("transactions")
        .select("*, category:categories(id, parent_id, name, color, icon, type)")
        .eq("user_id", user.id)
        .gte("occurred_at", periodRange.start.toISOString())
        .lte("occurred_at", periodRange.end.toISOString())
        .order("occurred_at", { ascending: false }),
      supabase
        .from("transactions")
        .select("type, amount")
        .eq("user_id", user.id)
        .lt("occurred_at", periodRange.start.toISOString()),
    ]);

    initialTransactions = (txData ?? []) as TransactionWithCategory[];
    initialMonthlyTransactions = initialTransactions;
    initialCarryOver = sumNet(prevRows);
    initialMonthlyCarryOver = initialCarryOver;
  } else {
    const monthRange = getPeriodRange("monthly", now, tzOffsetMinutes);
    const [
      { data: periodTxData },
      { data: monthTxData },
      { data: periodPrevRows },
      { data: monthPrevRows },
    ] = await Promise.all([
      supabase
        .from("transactions")
        .select("*, category:categories(id, parent_id, name, color, icon, type)")
        .eq("user_id", user.id)
        .gte("occurred_at", periodRange.start.toISOString())
        .lte("occurred_at", periodRange.end.toISOString())
        .order("occurred_at", { ascending: false }),
      supabase
        .from("transactions")
        .select("*, category:categories(id, parent_id, name, color, icon, type)")
        .eq("user_id", user.id)
        .gte("occurred_at", monthRange.start.toISOString())
        .lte("occurred_at", monthRange.end.toISOString())
        .order("occurred_at", { ascending: false }),
      supabase
        .from("transactions")
        .select("type, amount")
        .eq("user_id", user.id)
        .lt("occurred_at", periodRange.start.toISOString()),
      supabase
        .from("transactions")
        .select("type, amount")
        .eq("user_id", user.id)
        .lt("occurred_at", monthRange.start.toISOString()),
    ]);

    initialTransactions = (periodTxData ?? []) as TransactionWithCategory[];
    initialMonthlyTransactions = (monthTxData ?? []) as TransactionWithCategory[];
    initialCarryOver = sumNet(periodPrevRows);
    initialMonthlyCarryOver = sumNet(monthPrevRows);
  }

  return {
    userId: user.id,
    userEmail: user.email ?? "",
    isDemo: false,
    categories: (categories ?? []) as Category[],
    budgets: (budgetData ?? []) as CategoryBudget[],
    preferences,
    initialTransactions,
    initialMonthlyTransactions,
    initialCarryOver,
    initialMonthlyCarryOver,
  };
}
