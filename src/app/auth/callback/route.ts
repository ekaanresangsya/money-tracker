import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const cookieStore = await cookies();

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    const target = !error
      ? `${origin}/dashboard`
      : `${origin}/login?error=auth_callback_failed`;
    const response = NextResponse.redirect(target);
    if (cookieStore.get("oauth_flow")) {
      response.cookies.delete("oauth_flow");
    }
    return response;
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
