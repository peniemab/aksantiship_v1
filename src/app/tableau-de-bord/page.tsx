"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ScholarshipMatchCard } from "@/components/dashboard/ScholarshipMatchCard";
import { useBourses } from "@/hooks/useBourses";
import { filterScholarshipsForProfile } from "@/lib/matching";
import { STUDY_CYCLE_LABELS } from "@/lib/education-levels";
import { computeProfileCompletion } from "@/lib/profile-completion";
import type { StudyCycle } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import {
  ArrowRight,
  Check,
  Circle,
  Sparkles,
} from "lucide-react";

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

type CycleFilter = StudyCycle | "all";

const CYCLE_FILTERS: { id: CycleFilter; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "undergraduate", label: "Licence / Bachelor" },
  { id: "master", label: "Master" },
  { id: "doctorate", label: "Doctorat" },
];

function DashboardContent() {
  const { profile } = useAuth();
  const [cycleFilter, setCycleFilter] = useState<CycleFilter>("all");
  const { bourses, loading } = useBourses(
    profile
      ? {
          niveauEtudes: profile.niveauEtudes,
          nationalite: profile.nationalite,
          includeMatch: true,
        }
      : {},
  );

  const matches = useMemo(() => {
    if (!profile) return [];
    return filterScholarshipsForProfile(profile, bourses, { onlyMatches: true }).sort(
      (a, b) => b.score - a.score,
    );
  }, [profile, bourses]);

  const filteredMatches = useMemo(() => {
    if (cycleFilter === "all") return matches;
    return matches.filter((m) => m.scholarship.cyclesFinances.includes(cycleFilter));
  }, [matches, cycleFilter]);

  const openMatches = filteredMatches.filter((m) => m.scholarship.status === "encours");
  const recommended = openMatches.length > 0 ? openMatches : filteredMatches;
  const featured = recommended[0];
  const rest = recommended.slice(1, 5);
  const highlight = recommended.find((m) => m.score >= 70) ?? featured;

  const upcomingDeadlines = [...openMatches]
    .sort(
      (a, b) =>
        new Date(a.scholarship.dateCloture).getTime() -
        new Date(b.scholarship.dateCloture).getTime(),
    )
    .slice(0, 4);

  const profileCompletion = computeProfileCompletion(profile);

  const checklist = [
    { label: "Profil créé", done: Boolean(profile) },
    { label: "Nationalité renseignée", done: Boolean(profile?.nationalite?.trim()) },
    { label: "Documents déclarés", done: (profile?.documents.length ?? 0) > 0 },
    { label: "Passeport indiqué", done: Boolean(profile?.passeport) },
    {
      label: "Certificat de langue",
      done: Boolean(profile?.certificatLangue && profile.certificatLangue !== "Aucun"),
    },
  ];

  return (
    <div className="mx-auto flex min-w-0 max-w-7xl flex-col gap-8">
      {/* Filtres par cycle */}
      <section>
        <h2 className="text-lg font-bold text-foreground">Explorer par niveau</h2>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CYCLE_FILTERS.map((f) => {
            const active = cycleFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setCycleFilter(f.id)}
                className={[
                  "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition",
                  active
                    ? "bg-aksanti-red text-white shadow-sm"
                    : "border border-border bg-white text-foreground hover:bg-surface",
                ].join(" ")}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Pour vous — bento */}
      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-foreground">Pour vous</h2>
          <Link
            href="/opportunites"
            className="text-sm font-semibold text-aksanti-red hover:underline"
          >
            Voir tout
          </Link>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-muted">Chargement des recommandations…</p>
        ) : !profile ? (
          <div className="mt-4 rounded-2xl border border-dashed border-border bg-white p-6">
            <p className="text-sm text-muted">
              Créez votre profil candidat pour débloquer des bourses personnalisées.
            </p>
            <Link
              href="/profil"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-aksanti-red hover:underline"
            >
              Compléter mon profil
              <ArrowRight className="size-4" strokeWidth={2} aria-hidden />
            </Link>
          </div>
        ) : recommended.length === 0 ? (
          <p className="mt-6 text-sm text-muted">
            Aucune bourse compatible pour le filtre «{" "}
            {cycleFilter === "all" ? "Tous" : STUDY_CYCLE_LABELS[cycleFilter]} ». Essayez un autre
            niveau ou explorez le catalogue.
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {featured && (
              <ScholarshipMatchCard
                scholarship={featured.scholarship}
                match={featured}
                featured
              />
            )}
            {rest.map((m) => (
              <ScholarshipMatchCard
                key={m.scholarship.id}
                scholarship={m.scholarship}
                match={m}
              />
            ))}

            {highlight && (
              <article className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-aksanti-red via-aksanti-red-dark to-ship-orange p-5 text-white shadow-md md:col-span-2 lg:col-span-3">
                <div
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 80% 20%, rgba(255,255,255,0.45) 0%, transparent 40%)",
                  }}
                  aria-hidden
                />
                <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/85">
                      <Sparkles className="size-4" strokeWidth={2} aria-hidden />
                      Meilleure correspondance
                    </p>
                    <h3 className="text-xl font-extrabold leading-snug sm:text-2xl">
                      {highlight.scholarship.nom}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm text-white/85">
                      {highlight.scholarship.paysHote}
                      {highlight.reason ? ` — ${highlight.reason}` : ""}
                    </p>
                    <p className="mt-3 text-xs text-white/75">
                      Clôture : {formatDate(highlight.scholarship.dateCloture)}
                    </p>
                  </div>
                  <Link
                    href={`/opportunites/${encodeURIComponent(highlight.scholarship.id)}`}
                    className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-on-brand px-5 py-3 text-sm font-bold text-aksanti-red shadow-sm transition hover:opacity-95 md:self-auto"
                  >
                    Voir les détails
                    <ArrowRight className="size-4" strokeWidth={2} aria-hidden />
                  </Link>
                </div>
              </article>
            )}
          </div>
        )}
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Progression */}
        <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-foreground">Progression du profil</h2>
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-muted">Complétion</span>
              <span className="font-bold text-aksanti-red">{profileCompletion}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface">
              <div
                className="h-full rounded-full bg-gradient-to-r from-aksanti-red to-ship-orange transition-all"
                style={{ width: `${profileCompletion}%` }}
              />
            </div>
          </div>
          <ul className="mt-5 flex flex-col gap-2.5">
            {checklist.map((item) => (
              <li key={item.label} className="flex items-center gap-2 text-sm">
                {item.done ? (
                  <Check className="size-4 text-success" strokeWidth={2.5} aria-hidden />
                ) : (
                  <Circle className="size-4 text-muted" strokeWidth={2} aria-hidden />
                )}
                <span className={item.done ? "text-foreground" : "text-muted"}>{item.label}</span>
              </li>
            ))}
          </ul>
          {!profile && (
            <Link
              href="/profil"
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-aksanti-red hover:underline"
            >
              Compléter mon profil
              <ArrowRight className="size-4" strokeWidth={2} aria-hidden />
            </Link>
          )}
        </section>

        {/* Échéances */}
        <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-foreground">Prochaines échéances</h2>
            <Link
              href="/opportunites"
              className="text-sm font-semibold text-aksanti-red hover:underline"
            >
              Tout voir
            </Link>
          </div>
          {loading ? (
            <div className="mt-4 flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-surface" />
              ))}
            </div>
          ) : upcomingDeadlines.length === 0 ? (
            <p className="mt-6 text-sm text-muted">
              {profile
                ? "Aucune échéance proche pour vos bourses compatibles."
                : "Complétez votre profil pour voir les échéances personnalisées."}
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {upcomingDeadlines.map(({ scholarship }) => {
                const days = daysUntil(scholarship.dateCloture);
                const urgent = days <= 7;
                return (
                  <li key={scholarship.id}>
                    <Link
                      href={`/opportunites/${encodeURIComponent(scholarship.id)}`}
                      className="flex items-center justify-between gap-4 rounded-xl border border-border px-4 py-3 transition hover:border-aksanti-red/30"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-foreground">
                          {scholarship.nom}
                        </span>
                        <span className="text-xs text-muted">
                          {formatDate(scholarship.dateCloture)}
                        </span>
                      </span>
                      <span
                        className={[
                          "shrink-0 rounded-full px-3 py-1 text-xs font-bold",
                          urgent
                            ? "bg-aksanti-red/10 text-aksanti-red"
                            : "bg-ship-orange/15 text-ship-orange-dark",
                        ].join(" ")}
                      >
                        {days > 0 ? `${days} jours` : "Aujourd'hui"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section
        id="candidatures"
        className="rounded-2xl border border-dashed border-border bg-white/70 p-6"
      >
        <h2 className="text-lg font-bold text-foreground">Suivi des candidatures</h2>
        <p className="mt-2 text-sm text-muted">
          Bientôt disponible : suivez vos dossiers, deadlines et réponses au même endroit.
        </p>
      </section>
    </div>
  );
}

export default function TableauDeBordPage() {
  return (
    <DashboardShell>
      <DashboardContent />
    </DashboardShell>
  );
}
