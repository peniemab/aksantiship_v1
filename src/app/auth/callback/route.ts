import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { AUTH_RESET_PASSWORD_CALLBACK } from "@/lib/auth/auth-redirect-url";
import { supabaseAnonKey, supabaseUrl } from "@/lib/env";
import { safeRedirect } from "@/lib/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";

function isRecoveryFlow(url: URL, type: string | null, next: string): boolean {
  return (
    type === "recovery" ||
    url.searchParams.get("flow") === "recovery" ||
    next.includes("reinitialiser-mot-de-passe")
  );
}

/** Échange le lien e-mail (code PKCE ou token_hash) contre une session cookie. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  let next = safeRedirect(url.searchParams.get("next") ?? "/tableau-de-bord");
  const recovery = isRecoveryFlow(url, type, next);

  // Lien reset MDP → toujours le formulaire nouveau mot de passe (jamais le dashboard).
  if (recovery) {
    next = AUTH_RESET_PASSWORD_CALLBACK;
  }

  const redirectWithError = (errorCode: string) => {
    // Reset MDP : plutôt le formulaire OTP que "mot de passe oublié" seul
    const errorPage = recovery
      ? "/auth/reinitialiser-mot-de-passe"
      : "/auth/verifier-email";
    const redirectUrl = new URL(errorPage, url.origin);
    if (recovery) {
      redirectUrl.searchParams.set("otp", "1");
    } else {
      redirectUrl.searchParams.set("error", errorCode);
    }
    return NextResponse.redirect(redirectUrl);
  };

  if (!code && !(tokenHash && type)) {
    return redirectWithError("auth_callback_missing_code");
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

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error("auth callback exchangeCodeForSession:", error.message);
      // Souvent : lien ouvert hors du navigateur d'inscription (pas de code_verifier PKCE).
      // L'e-mail peut déjà être confirmé côté Supabase → l'utilisateur doit se connecter.
      return redirectWithError("auth_callback_exchange_failed");
    }
    return response;
  }

  const { error } = await supabase.auth.verifyOtp({
    type: type!,
    token_hash: tokenHash!,
  });

  if (error) {
    console.error("auth callback verifyOtp:", error.message);
    return redirectWithError("auth_callback_exchange_failed");
  }

  return response;
}
