/** E-mail en attente de confirmation (pas encore de session Supabase). */
export const PENDING_EMAIL_KEY = "aksantiship_pending_email";

export function savePendingEmail(email: string) {
  if (typeof window === "undefined") return;
  const value = email.trim().toLowerCase();
  try {
    localStorage.setItem(PENDING_EMAIL_KEY, value);
  } catch {
    /* private mode / quota */
  }
  try {
    sessionStorage.setItem(PENDING_EMAIL_KEY, value);
  } catch {
    /* ignore */
  }
}

export function loadPendingEmail(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return (
      localStorage.getItem(PENDING_EMAIL_KEY) ||
      sessionStorage.getItem(PENDING_EMAIL_KEY)
    );
  } catch {
    return null;
  }
}

export function clearPendingEmail() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(PENDING_EMAIL_KEY);
  } catch {
    /* ignore */
  }
  try {
    sessionStorage.removeItem(PENDING_EMAIL_KEY);
  } catch {
    /* ignore */
  }
}
