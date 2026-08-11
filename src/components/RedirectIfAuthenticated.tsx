"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

/** Compte connecté sur le site vitrine → envoi direct dans l'application. */
export function RedirectIfAuthenticated({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || !user) return;
    router.replace(user.emailVerified ? "/tableau-de-bord" : "/auth/verifier-email");
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] flex-1 items-center justify-center bg-surface">
        <p className="text-sm text-muted">Chargement…</p>
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex min-h-[50vh] flex-1 items-center justify-center bg-surface">
        <p className="text-sm text-muted">Redirection vers l&apos;application…</p>
      </div>
    );
  }

  return <>{children}</>;
}
