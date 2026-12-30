import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || password.length < 6) {
      return NextResponse.json(
        { error: "Email wajib diisi dan password minimal 6 karakter." },
        { status: 400 }
      );
    }

    const origin = new URL(request.url).origin;
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin}/auth/callback`,
      },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ hasSession: Boolean(data.session) });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mendaftar." },
      { status: 500 }
    );
  }
}
