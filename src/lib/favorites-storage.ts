import { createClient } from "@/lib/supabase/client";

export async function loadFavoriteIds(userId: string): Promise<string[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("favorites")
    .select("scholarship_id")
    .eq("user_id", userId);
  if (error) return [];
  return (data ?? []).map((row) => row.scholarship_id as string);
}

export async function addFavorite(userId: string, scholarshipId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("favorites")
    .upsert({ user_id: userId, scholarship_id: scholarshipId });
  if (error) console.error("favorites addFavorite error:", error.message);
}

export async function removeFavorite(userId: string, scholarshipId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("user_id", userId)
    .eq("scholarship_id", scholarshipId);
  if (error) console.error("favorites removeFavorite error:", error.message);
}

// Migration one-shot : copie les favoris du localStorage vers Supabase puis supprime la clé locale
const STORAGE_PREFIX = "aksantiship-favorites:";

// Charge immédiatement (client) pour éviter que l'utilisateur voie une liste vide
// pendant que Supabase charge/synchronise.
export function loadLocalFavoriteIds(userId: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const key = `${STORAGE_PREFIX}${userId}`;
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

export async function migrateLocalFavorites(userId: string): Promise<void> {
  if (typeof window === "undefined") return;
  const key = `${STORAGE_PREFIX}${userId}`;
  const raw = localStorage.getItem(key);
  if (!raw) return;
  try {
    const ids = JSON.parse(raw) as unknown;
    if (!Array.isArray(ids) || ids.length === 0) {
      localStorage.removeItem(key);
      return;
    }
    const supabase = createClient();
    await supabase.from("favorites").upsert(
      (ids as string[])
        .filter((id) => typeof id === "string")
        .map((id) => ({ user_id: userId, scholarship_id: id })),
    );
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}
