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
import { loadFavoriteIds, saveFavoriteIds } from "@/lib/favorites-storage";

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
    setFavoriteIds(loadFavoriteIds(user.id));
    setReady(true);
  }, [user?.id]);

  const persist = useCallback(
    (ids: string[]) => {
      setFavoriteIds(ids);
      if (user?.id) saveFavoriteIds(user.id, ids);
    },
    [user?.id],
  );

  const isFavorite = useCallback(
    (scholarshipId: string) => favoriteIds.includes(scholarshipId),
    [favoriteIds],
  );

  const toggleFavorite = useCallback(
    (scholarshipId: string) => {
      if (!user?.id) return;
      persist(
        favoriteIds.includes(scholarshipId)
          ? favoriteIds.filter((id) => id !== scholarshipId)
          : [scholarshipId, ...favoriteIds],
      );
    },
    [favoriteIds, persist, user?.id],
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
