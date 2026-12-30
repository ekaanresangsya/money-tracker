import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const origin = new URL(request.url).origin;
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback?source=oauth`,
      },
    });

    if (error || !data.url) {
      return NextResponse.json(
        { error: error?.message ?? "Gagal memulai login Google." },
        { status: 400 }
      );
    }

    return NextResponse.json({ url: data.url });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghubungkan ke Google." },
      { status: 500 }
    );
  }
}
