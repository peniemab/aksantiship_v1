"use client";

import { RequireAuth } from "@/components/RequireAuth";
import { Header } from "@/components/Header";
import { ScholarshipCard } from "@/components/ScholarshipCard";
import { Alert } from "@/components/ui/Form";
import { useFavorites } from "@/context/FavoritesContext";
import { useBourses } from "@/hooks/useBourses";
import { Bookmark } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

function FavorisContent() {
  const { favoriteIds, ready } = useFavorites();
  const { bourses, loading, error } = useBourses({});

  const favorites = useMemo(() => {
    if (!favoriteIds.length) return [];
    const byId = new Map(bourses.map((b) => [b.id, b]));
    return favoriteIds
      .map((id) => byId.get(id))
      .filter((b): b is NonNullable<typeof b> => Boolean(b));
  }, [bourses, favoriteIds]);

  const missingCount = ready ? Math.max(0, favoriteIds.length - favorites.length) : 0;

  return (
    <div className="min-w-0">
      <div className="flex items-start gap-3">
        <span className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-aksanti-red/10 text-aksanti-red">
          <Bookmark className="size-5" strokeWidth={2} aria-hidden />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Mes favoris</h1>
          <p className="mt-1 text-sm text-muted sm:text-base">
            Les bourses que vous avez sauvegardées pour y revenir plus tard.
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-4">
          <Alert type="error">{error}</Alert>
        </div>
      )}

      {loading || !ready ? (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-56 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : favoriteIds.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
          <p className="text-muted">Aucune bourse en favoris pour le moment.</p>
          <Link
            href="/opportunites"
            className="mt-4 inline-block text-sm font-semibold text-aksanti-red hover:underline"
          >
            Explorer les bourses
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-muted">
            {favorites.length} favori{favorites.length > 1 ? "s" : ""}
            {missingCount > 0
              ? ` · ${missingCount} plus disponible${missingCount > 1 ? "s" : ""} dans le catalogue`
              : ""}
          </p>
          <div className="mt-4 grid min-w-0 gap-6 lg:grid-cols-2">
            {favorites.map((scholarship) => (
              <div key={scholarship.id} className="min-w-0">
                <ScholarshipCard scholarship={scholarship} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function FavorisPage() {
  return (
    <>
      <Header />
      <main className="flex-1 overflow-x-hidden bg-surface py-8 sm:py-10">
        <div className="mx-auto min-w-0 max-w-6xl px-4 sm:px-6">
          <RequireAuth requireVerified>
            <FavorisContent />
          </RequireAuth>
        </div>
      </main>
    </>
  );
}
