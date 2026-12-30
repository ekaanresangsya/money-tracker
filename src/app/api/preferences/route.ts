import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type {
  ColorMode,
  PeriodFilter,
  ThemePreset,
  UserPreferences,
} from "@/types/database";

const VALID_PERIODS: PeriodFilter[] = ["daily", "weekly", "monthly", "yearly"];
const VALID_THEMES: ThemePreset[] = ["amber", "ocean", "forest", "berry"];
const VALID_MODES: ColorMode[] = ["light", "dark", "system"];

const DEFAULT_PREFERENCES: UserPreferences = {
  last_period: "monthly",
  theme_preset: "amber",
  color_mode: "system",
  monthly_budget_limit: null,
};

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data } = await supabase
    .from("user_preferences")
    .select("last_period, theme_preset, color_mode, monthly_budget_limit")
    .eq("user_id", user.id)
    .maybeSingle();

  return NextResponse.json({
    data: (data as UserPreferences | null) ?? DEFAULT_PREFERENCES,
  });
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const updates: Partial<UserPreferences> = {};

    if (VALID_PERIODS.includes(body.last_period)) {
      updates.last_period = body.last_period;
    }
    if (VALID_THEMES.includes(body.theme_preset)) {
      updates.theme_preset = body.theme_preset;
    }
    if (VALID_MODES.includes(body.color_mode)) {
      updates.color_mode = body.color_mode;
    }
    if (body.monthly_budget_limit === null) {
      updates.monthly_budget_limit = null;
    } else if (
      body.monthly_budget_limit !== undefined &&
      Number.isFinite(Number(body.monthly_budget_limit)) &&
      Number(body.monthly_budget_limit) > 0
    ) {
      updates.monthly_budget_limit = Number(body.monthly_budget_limit);
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "Tidak ada preferensi yang valid." },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("user_preferences").upsert(
      {
        user_id: user.id,
        ...updates,
      },
      { onConflict: "user_id" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan preferensi." },
      { status: 500 }
    );
  }
}
