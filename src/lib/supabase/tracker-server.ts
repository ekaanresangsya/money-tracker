import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { DEMO_CATEGORIES, DEMO_USER_ID } from "@/lib/demo-data";
import { getPeriodRange } from "@/lib/format";
import type {
  Category,
  TransactionWithCategory,
  UserPreferences,
} from "@/types/database";

const DEFAULT_PREFERENCES: UserPreferences = {
  last_period: "monthly",
  theme_preset: "amber",
  color_mode: "system",
};

export async function loadTrackerPageData(): Promise<{
  userId: string;
  userEmail: string;
  isDemo: boolean;
  categories: Category[];
  preferences: UserPreferences;
  initialTransactions?: TransactionWithCategory[];
  initialMonthlyTransactions?: TransactionWithCategory[];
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
        preferences: DEFAULT_PREFERENCES,
      };
    }
    redirect("/login");
  }

  const [{ data: initialCategories }, { data: prefData }] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("user_id", user.id)
      .order("name", { ascending: true }),
    supabase
      .from("user_preferences")
      .select("last_period, theme_preset, color_mode")
      .eq("user_id", user.id)
      .maybeSingle(),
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
  const now = new Date();
  const periodRange = getPeriodRange(preferences.last_period, now);

  let initialTransactions: TransactionWithCategory[] = [];
  let initialMonthlyTransactions: TransactionWithCategory[] = [];

  if (preferences.last_period === "monthly") {
    const { data: txData } = await supabase
      .from("transactions")
      .select("*, category:categories(id, parent_id, name, color, icon, type)")
      .eq("user_id", user.id)
      .gte("occurred_at", periodRange.start.toISOString())
      .lte("occurred_at", periodRange.end.toISOString())
      .order("occurred_at", { ascending: false });

    initialTransactions = (txData ?? []) as TransactionWithCategory[];
    initialMonthlyTransactions = initialTransactions;
  } else {
    const monthRange = getPeriodRange("monthly", now);
    const [{ data: periodTxData }, { data: monthTxData }] = await Promise.all([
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
    ]);

    initialTransactions = (periodTxData ?? []) as TransactionWithCategory[];
    initialMonthlyTransactions = (monthTxData ?? []) as TransactionWithCategory[];
  }

  return {
    userId: user.id,
    userEmail: user.email ?? "",
    isDemo: false,
    categories: (categories ?? []) as Category[],
    preferences,
    initialTransactions,
    initialMonthlyTransactions,
  };
}
