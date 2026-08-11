"use client";

import {
  ACTIVITY_OPTIONS,
  DIPLOMA_OPTIONS,
  EDUCATION_LEVEL_OPTIONS,
  ENGLISH_LEVEL_OPTIONS,
  PARENTAL_STATUS_OPTIONS,
} from "@/lib/constants";
import {
  computeProfileCompletion,
  profileInitials,
} from "@/lib/profile-completion";
import { formatGrade, resolveGradingScale } from "@/lib/grading";
import type { CandidateProfile, UserAccount } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import {
  BadgeCheck,
  FileText,
  FolderOpen,
  GraduationCap,
  KeyRound,
  LogOut,
  Pencil,
  Shield,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

function labelOf<T extends string>(
  options: { value: T; label: string }[],
  value: T | string,
): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium text-foreground">{value || "—"}</p>
    </div>
  );
}

/** Déconnexion accessible depuis le profil (espace application). */
export function ProfileLogoutButton({ className = "" }: { className?: string }) {
  const { logout } = useAuth();
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        void logout().then(() => {
          router.replace("/");
        });
      }}
      className={[
        "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-aksanti-red/40 hover:bg-aksanti-red/5 hover:text-aksanti-red sm:w-auto",
        className,
      ].join(" ")}
    >
      <LogOut className="size-4" strokeWidth={2} aria-hidden />
      Se déconnecter
    </button>
  );
}

function SectionCard({
  title,
  Icon,
  action,
  children,
  className = "",
}: {
  title: string;
  Icon: LucideIcon;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6 ${className}`}
    >
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
          <span
            className="flex size-8 items-center justify-center rounded-lg bg-aksanti-red/10 text-aksanti-red"
            aria-hidden
          >
            <Icon className="size-4" strokeWidth={2} />
          </span>
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function ProfileHero({
  profile,
  email,
  subtitle,
  completion,
  hint,
}: {
  profile: Pick<CandidateProfile, "nom" | "prenom" | "postNom">;
  email?: string;
  subtitle: string;
  completion: number;
  hint?: string;
}) {
  const fullName = [profile.prenom, profile.nom, profile.postNom].filter(Boolean).join(" ");

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 100% 0%, var(--ship-orange) 0%, transparent 42%), radial-gradient(circle at 0% 100%, var(--aksanti-red) 0%, transparent 36%)",
        }}
        aria-hidden
      />
      <div className="relative flex flex-col items-center gap-5 md:flex-row md:items-start">
        <div className="flex size-24 shrink-0 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-aksanti-red to-ship-orange text-2xl font-extrabold text-white shadow-md sm:size-28 sm:text-3xl">
          {profileInitials(profile.nom, profile.prenom)}
        </div>
        <div className="min-w-0 flex-1 text-center md:text-left">
          <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">{fullName}</h1>
          <p className="mt-1 text-base text-muted">{subtitle}</p>
          {email && <p className="mt-0.5 text-sm text-muted">{email}</p>}
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-foreground">Complétion du profil</span>
              <span className="text-sm font-bold text-aksanti-red">{completion}%</span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-surface"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completion}
              aria-label="Complétion du profil"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-aksanti-red to-ship-orange transition-all duration-700 ease-out"
                style={{ width: `${completion}%` }}
              />
            </div>
            {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProfileOverview({
  user,
  profile,
  canEdit,
  onEdit,
}: {
  user: UserAccount;
  profile: CandidateProfile;
  canEdit: boolean;
  onEdit: () => void;
}) {
  const completion = computeProfileCompletion(profile);
  const niveauLabel = labelOf(EDUCATION_LEVEL_OPTIONS, profile.niveauEtudes);
  const diplomaLabel = labelOf(DIPLOMA_OPTIONS, profile.dernierDiplome);
  const activityLabel = labelOf(ACTIVITY_OPTIONS, profile.activiteEnCours);
  const englishLabel = labelOf(ENGLISH_LEVEL_OPTIONS, profile.niveauAnglais);
  const parentalLabel = labelOf(PARENTAL_STATUS_OPTIONS, profile.statutParental);
  const scale = resolveGradingScale(profile.systemeNotation);
  const subtitle = profile.filiere
    ? `${niveauLabel} · ${profile.filiere}`
    : niveauLabel;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <ProfileHero
        profile={profile}
        email={user.email}
        subtitle={subtitle}
        completion={completion}
        hint={
          completion < 100
            ? "Complétez les champs manquants pour améliorer le matching des bourses."
            : "Profil prêt pour le matching des opportunités."
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Dernière mise à jour : {formatDate(profile.updatedAt)}
        </p>
        {canEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-2 rounded-xl bg-aksanti-red px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-aksanti-red-dark"
          >
            <Pencil className="size-4" strokeWidth={2} aria-hidden />
            Modifier mon profil
          </button>
        ) : (
          <p className="text-sm text-muted">
            Mise à jour après 1 mois avec{" "}
            <Link href="/abonnement" className="font-semibold text-aksanti-red hover:underline">
              abonnement actif
            </Link>
            .
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <SectionCard title="Informations personnelles" Icon={UserRound} className="lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Email" value={user.email} />
            <Field label="Téléphone" value={user.telephone} />
            <Field label="Date de naissance" value={formatDate(profile.dateNaissance)} />
            <Field label="Nationalité" value={profile.nationalite} />
            <Field label="Âge" value={`${profile.age} ans`} />
          </div>
        </SectionCard>

        <SectionCard title="Compte" Icon={Shield}>
          <div className="flex flex-col gap-4">
            <Field
              label="E-mail vérifié"
              value={user.emailVerified ? "Oui" : "Non — à confirmer"}
            />
            <Field label="Passeport" value={profile.passeport ? "Oui" : "Non"} />
            <Link
              href="/analyse-profil"
              className="inline-flex items-center gap-2 text-sm font-semibold text-aksanti-red hover:underline"
            >
              <Sparkles className="size-4" strokeWidth={2} aria-hidden />
              Voir l&apos;analyse du profil
            </Link>
            <Link
              href={`/auth/mot-de-passe-oublie?email=${encodeURIComponent(user.email)}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-aksanti-red hover:underline"
            >
              <KeyRound className="size-4" strokeWidth={2} aria-hidden />
              Changer mon mot de passe
            </Link>
            <ProfileLogoutButton className="w-full" />
          </div>
        </SectionCard>

        <SectionCard title="Parcours scolaire" Icon={GraduationCap} className="lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Dernier diplôme" value={diplomaLabel} />
            <Field label="Activité" value={activityLabel} />
            <Field label="Niveau d'études" value={niveauLabel} />
            <Field label="Filière" value={profile.filiere ?? "—"} />
            <Field
              label="Moyenne dernier diplôme"
              value={formatGrade(profile.moyenneDernierDiplome, scale)}
            />
            <Field label="Moyenne bac" value={formatGrade(profile.moyenneBac, scale)} />
            {profile.activiteEnCours === "travailleur" && (
              <>
                <Field
                  label="Expérience"
                  value={
                    profile.anneesExperience != null
                      ? `${profile.anneesExperience} an(s)`
                      : "—"
                  }
                />
                <Field label="Domaine" value={profile.domaineProfessionnel ?? "—"} />
              </>
            )}
          </div>
        </SectionCard>

        <SectionCard title="Éligibilité" Icon={BadgeCheck}>
          <div className="flex flex-col gap-4">
            <Field label="Niveau d'anglais" value={englishLabel} />
            <Field label="Certificat de langue" value={profile.certificatLangue} />
            <Field label="Statut parental" value={parentalLabel} />
          </div>
        </SectionCard>

        <SectionCard
          title="Documents déclarés"
          Icon={FolderOpen}
          className="md:col-span-2 lg:col-span-3"
        >
          {profile.documents.length === 0 ? (
            <p className="text-sm text-muted">
              Aucun document déclaré. Modifiez votre profil pour indiquer ceux que vous avez.
            </p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {profile.documents.map((doc) => (
                <li
                  key={doc}
                  className="flex items-start gap-3 rounded-xl bg-surface px-3 py-3 text-sm text-foreground"
                >
                  <span
                    className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-aksanti-red/10 text-aksanti-red"
                    aria-hidden
                  >
                    <FileText className="size-4" strokeWidth={2} />
                  </span>
                  <span className="font-medium leading-snug">{doc}</span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
