import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { AUTH_RESET_PASSWORD_CALLBACK } from "@/lib/auth/auth-redirect-url";
import { supabaseAnonKey, supabaseUrl } from "@/lib/env";
import { safeRedirect } from "@/lib/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";

/**
 * Confirmation e-mail via token_hash (sans PKCE).
 * Utilisé par le template Supabase :
 * {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/auth/reinitialiser-mot-de-passe
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const nextParam = url.searchParams.get("next");
  const recovery = type === "recovery" || (nextParam ?? "").includes("reinitialiser-mot-de-passe");
  const next = recovery
    ? AUTH_RESET_PASSWORD_CALLBACK
    : safeRedirect(nextParam ?? "/tableau-de-bord");

  const errorRedirect = () => {
    const page = recovery ? "/auth/mot-de-passe-oublie" : "/auth/verifier-email";
    const dest = new URL(page, url.origin);
    dest.searchParams.set("error", "auth_callback_exchange_failed");
    return NextResponse.redirect(dest);
  };

  if (!tokenHash || !type) {
    return errorRedirect();
  }

  const response = NextResponse.redirect(new URL(next, url.origin));

  const supabase = createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const { error } = await supabase.auth.verifyOtp({
    type,
    token_hash: tokenHash,
  });

  if (error) {
    console.error("auth/confirm verifyOtp:", error.message);
    return errorRedirect();
  }

  return response;
}
