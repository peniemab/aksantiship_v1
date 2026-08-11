import type { EmailOtpType } from "@supabase/supabase-js";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { AUTH_RESET_PASSWORD_CALLBACK } from "@/lib/auth/auth-redirect-url";
import { supabaseAnonKey, supabaseUrl } from "@/lib/env";
import { safeRedirect } from "@/lib/navigation";

/**
 * Confirmation e-mail via token_hash (sans PKCE) — fonctionne sur un autre
 * appareil / navigateur que celui de l'inscription.
 *
 * Template Supabase « Confirm signup » :
 * {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup&next=/tableau-de-bord
 *
 * Reset MDP :
 * {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/auth/reinitialiser-mot-de-passe
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const typeParam = url.searchParams.get("type");
  const nextParam = url.searchParams.get("next");
  const recovery =
    typeParam === "recovery" || (nextParam ?? "").includes("reinitialiser-mot-de-passe");
  const next = recovery
    ? AUTH_RESET_PASSWORD_CALLBACK
    : safeRedirect(nextParam ?? "/tableau-de-bord");

  const errorRedirect = (code = "auth_callback_exchange_failed") => {
    const page = recovery ? "/auth/mot-de-passe-oublie" : "/auth/verifier-email";
    const dest = new URL(page, url.origin);
    dest.searchParams.set("error", code);
    return NextResponse.redirect(dest);
  };

  if (!tokenHash) {
    return errorRedirect("auth_callback_missing_code");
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

  const typesToTry: EmailOtpType[] = [];
  if (recovery) {
    typesToTry.push("recovery");
  } else if (typeParam && typeParam !== "recovery") {
    typesToTry.push(typeParam as EmailOtpType);
    if (typeParam !== "signup") typesToTry.push("signup");
    if (typeParam !== "email") typesToTry.push("email");
  } else {
    typesToTry.push("signup", "email");
  }

  let lastError: string | null = null;
  for (const type of typesToTry) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });

    if (!error) {
      return response;
    }
    lastError = error.message;
    // Token déjà consommé / expiré : inutile d'essayer d'autres types
    if (/expired|already|used|invalid/i.test(error.message)) {
      break;
    }
  }

  console.error("auth/confirm verifyOtp:", lastError);
  return errorRedirect("auth_callback_exchange_failed");
}
