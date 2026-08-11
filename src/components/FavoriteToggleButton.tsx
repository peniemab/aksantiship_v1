"use client";

import { useFavorites } from "@/context/FavoritesContext";
import { Bookmark, BookmarkCheck } from "lucide-react";

export function FavoriteToggleButton({
  scholarshipId,
  className = "",
  size = "md",
}: {
  scholarshipId: string;
  className?: string;
  size?: "sm" | "md";
}) {
  const { isFavorite, toggleFavorite, ready } = useFavorites();
  const active = ready && isFavorite(scholarshipId);
  const iconClass = size === "sm" ? "size-4" : "size-5";

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(scholarshipId);
      }}
      className={[
        "inline-flex items-center justify-center rounded-full border transition active:scale-95",
        size === "sm" ? "size-9" : "size-10",
        active
          ? "border-aksanti-red/40 bg-aksanti-red/10 text-aksanti-red"
          : "border-border text-muted hover:border-aksanti-red/30 hover:text-aksanti-red",
        className,
      ].join(" ")}
      aria-label={active ? "Retirer des favoris" : "Ajouter aux favoris"}
      aria-pressed={active}
      title={active ? "Retirer des favoris" : "Ajouter aux favoris"}
    >
      {active ? (
        <BookmarkCheck className={iconClass} strokeWidth={2.25} aria-hidden />
      ) : (
        <Bookmark className={iconClass} strokeWidth={2} aria-hidden />
      )}
    </button>
  );
}
