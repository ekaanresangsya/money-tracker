import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const cookieStore = await cookies();
  const isOAuthFlow = cookieStore.get("oauth_flow")?.value === "1";

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    const provider = data?.user?.app_metadata?.provider;
    const isOAuth = isOAuthFlow || (provider && provider !== "email");

    if (isOAuth) {
      const target = !error
        ? `${origin}/dashboard`
        : `${origin}/login?error=auth_callback_failed`;
      const response = NextResponse.redirect(target);
      response.cookies.delete("oauth_flow");
      return response;
    }

    // Email verification flow: redirect to /login with verified banner
    const response = NextResponse.redirect(`${origin}/login?verified=true`);
    response.cookies.delete("oauth_flow");
    return response;
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
