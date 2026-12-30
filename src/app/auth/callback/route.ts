import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const source = searchParams.get("source");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (source === "oauth") {
      if (!error) {
        return NextResponse.redirect(`${origin}/dashboard`);
      }
      return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
    }

    // Email verification flow: redirect to /login with verified banner
    return NextResponse.redirect(`${origin}/login?verified=true`);
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
