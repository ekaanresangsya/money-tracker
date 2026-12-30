import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Sign out or redirect to login with verified notice if requested,
      // or let user see the verified confirmation on /login
      return NextResponse.redirect(`${origin}/login?verified=true`);
    }

    // Even if PKCE code exchange fails (e.g. opened in a different browser/email client),
    // Supabase /auth/v1/verify has already verified the email before redirecting here.
    return NextResponse.redirect(`${origin}/login?verified=true`);
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
