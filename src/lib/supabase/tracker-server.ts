import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Category, UserPreferences } from "@/types/database";

const DEFAULT_PREFERENCES: UserPreferences = {
  last_period: "monthly",
  theme_preset: "amber",
  color_mode: "system",
};

export async function loadTrackerPageData(): Promise<{
  userId: string;
  userEmail: string;
  categories: Category[];
  preferences: UserPreferences;
}> {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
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

  return {
    userId: user.id,
    userEmail: user.email ?? "",
    categories: (categories ?? []) as Category[],
    preferences: (prefData as UserPreferences | null) ?? DEFAULT_PREFERENCES,
  };
}
