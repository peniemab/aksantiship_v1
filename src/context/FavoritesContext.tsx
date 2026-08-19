"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";
import {
  addFavorite,
  loadFavoriteIds,
  loadLocalFavoriteIds,
  migrateLocalFavorites,
  removeFavorite,
} from "@/lib/favorites-storage";

interface FavoritesContextValue {
  favoriteIds: string[];
  count: number;
  isFavorite: (scholarshipId: string) => boolean;
  toggleFavorite: (scholarshipId: string) => void;
  ready: boolean;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!user?.id) {
      setFavoriteIds([]);
      setReady(true);
      return;
    }
    const userId = user.id;
    // Hydrate instantanément depuis localStorage pour éviter l'effet "liste vide"
    // pendant que Supabase charge.
    setFavoriteIds(loadLocalFavoriteIds(userId));
    setReady(true);

    void (async () => {
      await migrateLocalFavorites(userId);
      const ids = await loadFavoriteIds(userId);
      setFavoriteIds(ids);
    })();
  }, [user?.id]);

  const isFavorite = useCallback(
    (scholarshipId: string) => favoriteIds.includes(scholarshipId),
    [favoriteIds],
  );

  const toggleFavorite = useCallback(
    (scholarshipId: string) => {
      if (!user?.id) return;
      const userId = user.id;
      const isCurrentlyFav = favoriteIds.includes(scholarshipId);

      // Mise à jour optimiste immédiate
      setFavoriteIds((prev) =>
        isCurrentlyFav
          ? prev.filter((id) => id !== scholarshipId)
          : [scholarshipId, ...prev],
      );

      // Synchronisation Supabase en arrière-plan
      void (isCurrentlyFav
        ? removeFavorite(userId, scholarshipId)
        : addFavorite(userId, scholarshipId));
    },
    [favoriteIds, user?.id],
  );

  const value = useMemo(
    () => ({
      favoriteIds,
      count: favoriteIds.length,
      isFavorite,
      toggleFavorite,
      ready,
    }),
    [favoriteIds, isFavorite, toggleFavorite, ready],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within FavoritesProvider");
  return ctx;
}
