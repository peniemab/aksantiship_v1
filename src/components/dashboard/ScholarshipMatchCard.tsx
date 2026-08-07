import type { Scholarship } from "@/lib/types";
import type { ScholarshipMatch } from "@/lib/matching";
import { formatDate } from "@/lib/utils";
import { CalendarDays, MapPin } from "lucide-react";
import Link from "next/link";

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function ScholarshipMatchCard({
  scholarship,
  match,
  featured = false,
}: {
  scholarship: Scholarship;
  match?: ScholarshipMatch;
  featured?: boolean;
}) {
  const days = daysUntil(scholarship.dateCloture);
  const urgent = days >= 0 && days <= 7;
  const allowance = scholarship.allocationMensuelle
    ? `${scholarship.allocationMensuelle.toLocaleString("fr-FR")} € / mois`
    : scholarship.valeurFinanciere ?? "Voir détails";
  const href = `/opportunites/${encodeURIComponent(scholarship.id)}`;

  return (
    <Link
      href={href}
      className={[
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md",
        featured ? "md:col-span-2" : "",
      ].join(" ")}
    >
      {featured && (
        <div
          className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-aksanti-red/10 blur-3xl transition group-hover:bg-ship-orange/20"
          aria-hidden
        />
      )}

      <div className="relative z-10 flex items-start justify-between gap-2">
        <span
          className={[
            "rounded-full px-2.5 py-1 text-[11px] font-bold",
            scholarship.status === "encours"
              ? "bg-success/15 text-success"
              : scholarship.status === "a_venir"
                ? "bg-ship-orange/15 text-ship-orange-dark"
                : "bg-aksanti-red/10 text-aksanti-red",
          ].join(" ")}
        >
          {scholarship.status === "encours"
            ? "Ouverte"
            : scholarship.status === "a_venir"
              ? "À venir"
              : "Fermée"}
        </span>
        {match?.matches && (
          <span className="rounded-full bg-aksanti-red/10 px-2.5 py-1 text-[11px] font-bold text-aksanti-red">
            {match.score}% match
          </span>
        )}
      </div>

      <h3 className="relative z-10 mt-4 line-clamp-2 text-base font-bold leading-snug text-foreground group-hover:text-aksanti-red">
        {scholarship.nom}
      </h3>
      <p className="relative z-10 mt-2 flex items-center gap-1.5 text-sm text-muted">
        <MapPin className="size-4 shrink-0" strokeWidth={2} aria-hidden />
        {scholarship.paysHote}
        {scholarship.province ? ` · ${scholarship.province}` : ""}
      </p>

      <div className="relative z-10 mt-auto grid grid-cols-2 gap-3 border-t border-border pt-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Montant</p>
          <p className="mt-1 text-sm font-semibold text-foreground">{allowance}</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            Date limite
          </p>
          <p
            className={[
              "mt-1 flex items-center gap-1 text-sm font-semibold",
              urgent ? "text-aksanti-red" : "text-foreground",
            ].join(" ")}
          >
            <CalendarDays className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
            {days < 0
              ? "Clôturée"
              : days === 0
                ? "Aujourd'hui"
                : days <= 7
                  ? `Dans ${days} j`
                  : formatDate(scholarship.dateCloture)}
          </p>
        </div>
      </div>
    </Link>
  );
}
