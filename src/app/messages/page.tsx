"use client";

import { RequireAuth } from "@/components/RequireAuth";
import { Header } from "@/components/Header";
import { MessageSquare } from "lucide-react";
import Link from "next/link";

function MessagesContent() {
  return (
    <div className="min-w-0">
      <div className="flex items-start gap-3">
        <span className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-aksanti-red/10 text-aksanti-red">
          <MessageSquare className="size-5" strokeWidth={2} aria-hidden />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Messages</h1>
          <p className="mt-1 text-sm text-muted sm:text-base">
            Échanges avec l&apos;équipe Aksantiship et alertes candidature.
          </p>
        </div>
      </div>

      <div className="mt-10 rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
        <p className="text-base font-semibold text-foreground">Bientôt disponible</p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          La messagerie arrivera dans une prochaine version. En attendant, explorez les bourses
          adaptées à votre profil.
        </p>
        <Link
          href="/opportunites"
          className="mt-5 inline-block text-sm font-semibold text-aksanti-red hover:underline"
        >
          Voir les bourses
        </Link>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <>
      <Header />
      <main className="flex-1 overflow-x-hidden bg-surface py-8 sm:py-10">
        <div className="mx-auto min-w-0 max-w-6xl px-4 sm:px-6">
          <RequireAuth requireVerified>
            <MessagesContent />
          </RequireAuth>
        </div>
      </main>
    </>
  );
}
