"use client";

import { CountryFlag } from "@/components/CountryFlag";
import { ScholarshipApplicationBadge } from "@/components/ScholarshipApplicationBadge";
import { getScholarshipOfficialLinkLabel } from "@/lib/bourses/canada-application";
import { STUDY_CYCLE_LABELS } from "@/lib/education-levels";
import type { Scholarship } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CalendarDays,
  CircleDollarSign,
  FileText,
  Globe2,
  GraduationCap,
  Languages,
  MapPin,
  School,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

const STATUS_LABELS = {
  encours: { label: "Ouverte", className: "bg-success text-white" },
  fermee: { label: "Fermée", className: "bg-aksanti-red text-white" },
  a_venir: { label: "À venir", className: "bg-ship-orange text-white" },
} as const;

type DetailTab = "description" | "eligibilite" | "documents";

const ELIGIBILITY_HINTS: { match: RegExp; title: string; Icon: LucideIcon }[] = [
  { match: /dipl[oô]me|bachelor|licence|master|phd|doctorat|degree|school/i, title: "Diplôme", Icon: School },
  { match: /note|moyenne|gpa|grade|classement|honou?rs|2:1/i, title: "Notes", Icon: GraduationCap },
  { match: /langue|english|anglais|ielts|toefl|testdaf|fran[cç]ais|language/i, title: "Langue", Icon: Languages },
  { match: /\b[aâ]ge\b|ans\b|years?\s*old|under\s*\d+/i, title: "Âge", Icon: UserRound },
  { match: /nationalit|citoyen|citizen|pays|country|origine/i, title: "Nationalité", Icon: Globe2 },
  { match: /passeport|visa|s[eé]jour/i, title: "Documents", Icon: FileText },
];

function daysUntil(dateStr: string): number | null {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function eligibilityMeta(condition: string, index: number) {
  const found = ELIGIBILITY_HINTS.find((h) => h.match.test(condition));
  if (found) return found;
  const fallback: LucideIcon[] = [School, GraduationCap, Languages, UserRound, Globe2, FileText];
  return {
    title: `Critère ${index + 1}`,
    Icon: fallback[index % fallback.length]!,
  };
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</span>
      <span className="truncate text-base font-bold text-foreground sm:text-lg">{value}</span>
    </div>
  );
}

function InfoTile({
  icon: Icon,
  title,
  body,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
}) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-border bg-surface-elevated p-4 shadow-sm">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-aksanti-red/10 text-aksanti-red">
        <Icon className="size-5" strokeWidth={2} aria-hidden />
      </span>
      <div className="min-w-0">
        <h3 className="text-base font-bold text-foreground">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
      </div>
    </div>
  );
}

export function ScholarshipDetailView({ scholarship }: { scholarship: Scholarship }) {
  const [tab, setTab] = useState<DetailTab>("description");
  const status = STATUS_LABELS[scholarship.status];
  const remaining = daysUntil(scholarship.dateCloture);
  const cycles = scholarship.cyclesFinances
    .map((c) => STUDY_CYCLE_LABELS[c])
    .join(", ");
  const niveau = scholarship.niveauDisponible.join(", ") || "—";
  const financement =
    scholarship.valeurFinanciere ||
    (scholarship.allocationMensuelle
      ? `${scholarship.allocationMensuelle} € / mois`
      : "Voir le site officiel");
  const applyLabel = getScholarshipOfficialLinkLabel(scholarship);
  const locationLabel = [scholarship.paysHote, scholarship.province].filter(Boolean).join(" · ");

  const practicalItems = useMemo(() => {
    const items: { title: string; body: string; Icon: LucideIcon }[] = [
      { title: "Niveaux", body: niveau, Icon: GraduationCap },
      { title: "Cycles financés", body: cycles || "Non précisé", Icon: School },
    ];
    if (scholarship.langueEnseignement || scholarship.languesRequises?.length) {
      items.push({
        title: "Langues",
        body:
          scholarship.langueEnseignement ||
          scholarship.languesRequises?.join(" · ") ||
          "—",
        Icon: Languages,
      });
    }
    if (scholarship.organisme) {
      items.push({ title: "Organisme", body: scholarship.organisme, Icon: School });
    }
    if (scholarship.communaute) {
      items.push({ title: "Communauté", body: scholarship.communaute, Icon: Globe2 });
    }
    if (scholarship.typeCandidature) {
      items.push({
        title: "Type de candidature",
        body: scholarship.typeCandidature.replaceAll("_", " "),
        Icon: FileText,
      });
    }
    return items;
  }, [cycles, niveau, scholarship]);

  const tabs = [
    { id: "description" as const, label: "Description" },
    { id: "eligibilite" as const, label: "Éligibilité" },
    { id: "documents" as const, label: "Infos & documents" },
  ];

  const deadlineHint =
    remaining == null
      ? formatDate(scholarship.dateCloture)
      : remaining < 0
        ? "Clôture dépassée"
        : remaining === 0
          ? "Clôture aujourd'hui"
          : `Clôture dans ${remaining} jour${remaining > 1 ? "s" : ""}`;

  return (
    <div className="min-h-dvh bg-surface pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-foreground md:pb-12">
      {/* Barre tâche — maquette */}
      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/opportunites"
            className="inline-flex size-10 items-center justify-center rounded-full text-aksanti-red transition hover:bg-aksanti-red/10 active:scale-95"
            aria-label="Retour aux opportunités"
          >
            <ArrowLeft className="size-5" strokeWidth={2} />
          </Link>
          <p className="text-lg font-extrabold tracking-tight text-aksanti-red">Aksantiship</p>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full text-muted transition hover:bg-surface-elevated hover:text-aksanti-red active:scale-95"
            title="Favoris bientôt disponibles"
            aria-label="Favoris (bientôt)"
          >
            <Bookmark className="size-5" strokeWidth={2} />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl">
        {/* Hero plein largeur — sans photo inventée, atmosphère marque */}
        <section className="relative h-[min(53vw,22rem)] min-h-[17rem] w-full md:h-[27.5rem] md:min-h-0">
          <div
            className="absolute inset-0 bg-gradient-to-br from-aksanti-red via-aksanti-red-dark to-ship-orange"
            aria-hidden
          />
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(circle at 18% 25%, rgba(255,255,255,0.35) 0%, transparent 42%), radial-gradient(circle at 88% 70%, rgba(247,148,29,0.55) 0%, transparent 48%)",
            }}
            aria-hidden
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/25 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6 md:p-8">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0 text-white">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur-sm ${status.className}`}
                  >
                    {status.label}
                  </span>
                  <ScholarshipApplicationBadge scholarship={scholarship} />
                </div>
                <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl">
                  {scholarship.nom}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/90 sm:text-base">
                  <span className="inline-flex items-center gap-2">
                    <CountryFlag country={scholarship.paysHote} size="sm" />
                    <MapPin className="size-4 shrink-0" strokeWidth={2} aria-hidden />
                    {locationLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CircleDollarSign className="size-4 shrink-0" strokeWidth={2} aria-hidden />
                    {financement}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="relative z-20 mx-auto -mt-6 max-w-4xl px-4 sm:px-6 md:px-8">
          {/* Stats glass */}
          <div className="mb-8 grid grid-cols-2 gap-4 rounded-xl border border-border/60 bg-surface-elevated/90 p-4 shadow-lg backdrop-blur-md md:grid-cols-4 md:gap-5 md:p-5">
            <Stat label="Deadline" value={formatDate(scholarship.dateCloture)} />
            <Stat label="Niveau" value={niveau} />
            <Stat label="Cycle" value={cycles || "—"} />
            <Stat label="Financement" value={financement} />
          </div>

          {/* Tabs */}
          <div className="mb-6 flex gap-6 overflow-x-auto border-b border-border">
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={[
                    "shrink-0 border-b-2 pb-2.5 text-sm font-semibold transition",
                    active
                      ? "border-aksanti-red text-aksanti-red"
                      : "border-transparent text-muted hover:text-foreground",
                  ].join(" ")}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {tab === "description" && (
            <section className="mb-10 animate-in fade-in duration-200">
              <h2 className="mb-4 text-xl font-extrabold text-foreground sm:text-2xl">
                À propos de la bourse
              </h2>
              {scholarship.organisme && (
                <p className="mb-4 text-sm text-muted sm:text-base">
                  Organisme :{" "}
                  <strong className="font-semibold text-foreground">{scholarship.organisme}</strong>
                </p>
              )}
              {scholarship.avantages.length > 0 ? (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-muted sm:text-base">
                    Voici les avantages et couvertures recensés pour cette opportunité. Le dossier
                    officiel reste la référence pour postuler.
                  </p>
                  <ul className="flex flex-col gap-2.5">
                    {scholarship.avantages.map((item) => (
                      <li
                        key={item}
                        className="rounded-xl border border-border bg-surface-elevated px-4 py-3 text-sm leading-relaxed text-foreground shadow-sm"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-muted sm:text-base">
                  Le détail narratif complet n&apos;est pas encore enrichi pour cette fiche. Les
                  informations clés (deadline, niveau, financement) sont ci-dessus ; le site
                  officiel complète le dossier.
                </p>
              )}
            </section>
          )}

          {tab === "eligibilite" && (
            <section className="mb-10">
              <h2 className="mb-4 text-xl font-extrabold text-foreground sm:text-2xl">
                Critères d&apos;éligibilité
              </h2>
              {scholarship.conditionsEligibilite.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {scholarship.conditionsEligibilite.map((condition, index) => {
                    const { title, Icon } = eligibilityMeta(condition, index);
                    return (
                      <InfoTile key={`${index}-${condition}`} icon={Icon} title={title} body={condition} />
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted sm:text-base">
                  Les critères détaillés seront affichés dès qu&apos;ils sont extraits à
                  l&apos;import. En attendant, vérifiez-les sur le site officiel avant de postuler.
                </p>
              )}
              {scholarship.nationalitesEligibles && scholarship.nationalitesEligibles.length > 0 && (
                <div className="mt-4 rounded-xl border border-border bg-surface-elevated p-4 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Nationalités éligibles
                  </p>
                  <p className="mt-2 text-sm text-foreground">
                    {scholarship.nationalitesEligibles.join(", ")}
                  </p>
                </div>
              )}
            </section>
          )}

          {tab === "documents" && (
            <section className="mb-10">
              <h2 className="mb-4 text-xl font-extrabold text-foreground sm:text-2xl">
                Infos &amp; documents
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {practicalItems.map((item) => (
                  <InfoTile key={item.title} icon={item.Icon} title={item.title} body={item.body} />
                ))}
              </div>
              <p className="mt-5 flex items-start gap-2 text-sm text-muted">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-ship-orange" strokeWidth={2} />
                Date de clôture indiquée : {formatDate(scholarship.dateCloture)}. Confirmez toujours
                sur le site officiel avant d&apos;envoyer un dossier.
              </p>
            </section>
          )}
        </div>
      </main>

      {/* Sticky bottom CTA — maquette */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface/90 p-4 shadow-[0_-10px_25px_rgba(0,0,0,0.06)] backdrop-blur-md pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
          <div className="hidden min-w-0 md:block">
            <p className="truncate text-base font-bold text-foreground">{scholarship.nom}</p>
            <p className="text-sm text-muted">{deadlineHint}</p>
          </div>
          <a
            href={scholarship.lienOfficiel}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ship-orange px-8 py-3 text-sm font-bold text-white shadow-md transition hover:bg-ship-orange-dark active:scale-[0.98] md:w-auto"
          >
            <span className="truncate">
              {applyLabel.includes("site") || applyLabel.includes("officiel")
                ? "Postuler maintenant"
                : applyLabel.replace(/\s*→\s*$/, "")}
            </span>
            <ArrowRight className="size-4 shrink-0" strokeWidth={2.5} aria-hidden />
          </a>
        </div>
      </div>
    </div>
  );
}
