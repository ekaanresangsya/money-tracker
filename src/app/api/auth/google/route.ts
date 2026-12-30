import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const origin = new URL(request.url).origin;
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback`,
      },
    });

    if (error || !data.url) {
      return NextResponse.json(
        { error: error?.message ?? "Gagal memulai login Google." },
        { status: 400 }
      );
    }

    const response = NextResponse.json({ url: data.url });
    response.cookies.set("oauth_flow", "1", {
      path: "/",
      maxAge: 600,
      httpOnly: true,
      sameSite: "lax",
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghubungkan ke Google." },
      { status: 500 }
    );
  }
}
