import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/types/database";

export async function loadTrackerPageData(): Promise<{
  userId: string;
  userEmail: string;
  categories: Category[];
}> {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  let { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("user_id", user.id)
    .order("name", { ascending: true });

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
  };
}
