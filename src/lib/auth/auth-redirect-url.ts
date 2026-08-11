import { appBaseUrl } from "@/lib/env";

function stripTrailingSlash(url: string): string {
  return url.replace(/\/$/, "");
}

/**
 * URL publique de l'app.
 * - Navigateur : origine courante (localhost, aksantiship.vercel.app, previews…)
 * - Serveur (e-mails, callbacks) : APP_BASE_URL / NEXT_PUBLIC_APP_BASE_URL
 */
export function publicAppBaseUrl(): string {
  if (typeof window !== "undefined") {
    return stripTrailingSlash(window.location.origin);
  }
  return stripTrailingSlash(appBaseUrl());
}

/** Lien de retour après e-mail Supabase (reset MDP, confirmation, etc.). */
export function authCallbackUrl(nextPath: string): string {
  const next = nextPath.startsWith("/") ? nextPath : `/${nextPath}`;
  const params = new URLSearchParams({ next });
  return `${publicAppBaseUrl()}/auth/callback?${params.toString()}`;
}

/**
 * URL de callback pour les e-mails Auth (fallback ConfirmationURL / PKCE).
 * Toujours basée sur APP_BASE_URL (domaine public), jamais sur localhost —
 * sinon le lien dans la boîte mail pointe vers une machine inaccessible.
 *
 * Préférer le template TokenHash → /auth/confirm (voir authEmailConfirmUrl)
 * pour que la confirmation marche sur un autre appareil.
 */
export function authEmailCallbackUrl(nextPath: string): string {
  const next = nextPath.startsWith("/") ? nextPath : `/${nextPath}`;
  const params = new URLSearchParams({ next });
  return `${stripTrailingSlash(appBaseUrl())}/auth/callback?${params.toString()}`;
}

/**
 * Cible recommandée pour le template Supabase « Confirm signup »
 * (à coller dans le dashboard, avec {{ .TokenHash }}) :
 * `{APP_BASE_URL}/auth/confirm?token_hash={{ .TokenHash }}&type=signup&next=/tableau-de-bord`
 */
export function authEmailConfirmUrl(nextPath = "/tableau-de-bord"): string {
  const next = nextPath.startsWith("/") ? nextPath : `/${nextPath}`;
  const params = new URLSearchParams({
    token_hash: "{{ .TokenHash }}",
    type: "signup",
    next,
  });
  return `${stripTrailingSlash(appBaseUrl())}/auth/confirm?${params.toString()}`;
}

/** Page de saisie du nouveau mot de passe (après clic sur le lien e-mail). */
export const AUTH_RESET_PASSWORD_CALLBACK = "/auth/reinitialiser-mot-de-passe";

/**
 * RedirectTo après verify Supabase (flux PKCE par défaut).
 * Même origine que le navigateur qui a demandé le lien (cookies code verifier).
 */
export function authPasswordResetRedirectUrl(): string {
  const params = new URLSearchParams({
    next: AUTH_RESET_PASSWORD_CALLBACK,
    flow: "recovery",
  });
  return `${publicAppBaseUrl()}/auth/callback?${params.toString()}`;
}
