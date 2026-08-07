"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Bell, Search } from "lucide-react";

function useTimeGreeting(): string {
  const [greeting, setGreeting] = useState("Bonjour");

  useEffect(() => {
    const hour = new Date().getHours();
    // Bonsoir à partir de 18h, jusqu'à 5h du matin
    setGreeting(hour >= 18 || hour < 5 ? "Bonsoir" : "Bonjour");
  }, []);

  return greeting;
}

export function DashboardTopBar() {
  const { user, hasActiveSubscription } = useAuth();
  const greeting = useTimeGreeting();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-surface-elevated/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="min-w-0">
        <p className="truncate text-lg font-bold text-foreground sm:text-xl">
          {greeting} {user?.prenom ?? "candidat"}
        </p>
        <p className="truncate text-sm text-muted">Votre espace candidat Aksantiship</p>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {hasActiveSubscription ? (
          <span className="hidden rounded-full bg-success/15 px-3 py-1 text-xs font-bold uppercase tracking-wide text-success sm:inline">
            Premium
          </span>
        ) : (
          <Link
            href="/abonnement"
            className="hidden rounded-full border border-aksanti-red/30 px-3 py-1 text-xs font-bold text-aksanti-red sm:inline"
          >
            Standard
          </Link>
        )}
        <ThemeToggle />
        <Link
          href="/opportunites"
          className="flex size-10 items-center justify-center rounded-full border border-border text-muted transition hover:border-aksanti-red/30 hover:text-aksanti-red"
          aria-label="Rechercher des bourses"
        >
          <Search className="size-5" strokeWidth={2} />
        </Link>
        <button
          type="button"
          className="relative flex size-10 items-center justify-center rounded-full border border-border text-muted transition hover:border-aksanti-red/30 hover:text-aksanti-red"
          aria-label="Notifications (bientôt)"
          title="Notifications bientôt disponibles"
        >
          <Bell className="size-5" strokeWidth={2} />
        </button>
      </div>
    </header>
  );
}
