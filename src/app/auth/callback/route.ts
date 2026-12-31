import { NextResponse } from "next/server";
import { PASSWORD_RESET_ROUTE } from "@/lib/auth/routes";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

function getSafeRedirectPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return PASSWORD_RESET_ROUTE;
  }
  return rawNext;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const nextPath = getSafeRedirectPath(url.searchParams.get("next"));

  if (!code || !isSupabaseConfigured()) {
    return NextResponse.redirect(
      new URL("/esqueci-senha?error=link-invalido", url.origin)
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      new URL("/esqueci-senha?error=link-invalido", url.origin)
    );
  }

  return NextResponse.redirect(new URL(nextPath, url.origin));
}
