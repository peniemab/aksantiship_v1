"use client";

import { RequireAuth } from "@/components/RequireAuth";
import { ProfileHero, ProfileLogoutButton, ProfileOverview } from "@/components/profile/ProfileOverview";
import { Alert, Button, FormField, Input, Select } from "@/components/ui/Form";
import {
  ACTIVITY_OPTIONS,
  DIPLOMA_OPTIONS,
  DOCUMENT_OPTIONS,
  EDUCATION_LEVEL_OPTIONS,
  ENGLISH_LEVEL_OPTIONS,
  GRADING_SCALE_OPTIONS,
  LANGUAGE_CERTIFICATES,
  NATIONALITY_OPTIONS,
  PARENTAL_STATUS_OPTIONS,
} from "@/lib/constants";
import { suggestEducationLevel } from "@/lib/education-levels";
import type { EducationLevel } from "@/lib/education-levels";
import { computeFormCompletion } from "@/lib/profile-completion";
import type { ActivityStatus, CandidateProfile, DiplomaLevel, GradingScale } from "@/lib/types";
import { calculateAge, canUpdateProfile } from "@/lib/utils";
import {
  DEFAULT_GRADING_SCALE,
  gradingScaleMax,
  gradingScaleStep,
  resolveGradingScale,
} from "@/lib/grading";
import { useAuth } from "@/context/AuthContext";
import { Header } from "@/components/Header";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";

const DRAFT_KEY = "aksantiship_draft_profil";
const STEP_KEY = "aksantiship_draft_profil_step";

// Wizard profil candidat
const STEPS = [
  { id: 1, title: "Identité", short: "Qui vous êtes" },
  { id: 2, title: "Parcours", short: "Études & activité" },
  { id: 3, title: "Éligibilité", short: "Langues & documents" },
] as const;

type ProfileFormState = {
  nom: string;
  postNom: string;
  prenom: string;
  dateNaissance: string;
  nationalite: string;
  nationaliteAutre: string;
  niveauEtudes: EducationLevel | "";
  dernierDiplome: DiplomaLevel | "";
  filiere: string;
  moyenneDernierDiplome: string;
  moyenneBac: string;
  systemeNotation: GradingScale;
  activiteEnCours: ActivityStatus | "";
  niveauAnglais: string;
  statutParental: string;
  anneesExperience: string;
  domaineProfessionnel: string;
  certificatLangue: string;
  passeport: string;
  documents: string[];
};

const emptyForm: ProfileFormState = {
  nom: "",
  postNom: "",
  prenom: "",
  dateNaissance: "",
  nationalite: "",
  nationaliteAutre: "",
  niveauEtudes: "",
  dernierDiplome: "",
  filiere: "",
  moyenneDernierDiplome: "",
  moyenneBac: "",
  systemeNotation: DEFAULT_GRADING_SCALE,
  activiteEnCours: "",
  niveauAnglais: "",
  statutParental: "",
  anneesExperience: "",
  domaineProfessionnel: "",
  certificatLangue: "Aucun",
  passeport: "",
  documents: [],
};

function StepIndicator({ step }: { step: number }) {
  const percent = Math.round((step / STEPS.length) * 100);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-border/80"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={`Étape ${step} sur ${STEPS.length}`}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-aksanti-red to-ship-orange transition-all duration-300 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <ol className="flex items-center gap-2 sm:gap-3">
        {STEPS.map((s, index) => {
          const done = step > s.id;
          const current = step === s.id;
          return (
            <li key={s.id} className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
              <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                <span
                  className={[
                    "flex size-8 items-center justify-center rounded-full text-sm font-bold transition",
                    done || current
                      ? "bg-aksanti-red text-white"
                      : "bg-surface text-muted ring-1 ring-border",
                  ].join(" ")}
                  aria-current={current ? "step" : undefined}
                >
                  {done ? <Check className="size-4" strokeWidth={2.5} aria-hidden /> : s.id}
                </span>
                <span
                  className={[
                    "truncate text-center text-[11px] font-semibold sm:text-xs",
                    current ? "text-aksanti-red" : "text-muted",
                  ].join(" ")}
                >
                  {s.title}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <span
                  className={[
                    "mb-5 h-0.5 w-full max-w-8 shrink-0 rounded sm:max-w-12",
                    step > s.id ? "bg-aksanti-red" : "bg-border",
                  ].join(" ")}
                  aria-hidden
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ProfileForm() {
  const { user, profile, hasActiveSubscription, saveProfile } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState<ProfileFormState>(emptyForm);
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [niveauManuallySet, setNiveauManuallySet] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const isPrimary = form.dernierDiplome === "certificat_primaire";
  const isBac = form.dernierDiplome === "bac";
  const isTravailleur = form.activiteEnCours === "travailleur";
  const gradingScale = resolveGradingScale(form.systemeNotation);
  const gradeMax = gradingScaleMax(gradingScale);
  const gradeStep = gradingScaleStep(gradingScale);
  const isEditing = !!profile;
  const canEdit = !isEditing || canUpdateProfile(profile?.updatedAt, hasActiveSubscription);
  const wizardCompletion = computeFormCompletion(form);

  useEffect(() => {
    if (profile) {
      setForm({
        nom: profile.nom,
        postNom: profile.postNom,
        prenom: profile.prenom,
        dateNaissance: profile.dateNaissance,
        nationalite: profile.nationalite
          ? NATIONALITY_OPTIONS.includes(
              profile.nationalite as (typeof NATIONALITY_OPTIONS)[number],
            )
            ? profile.nationalite
            : "Autre"
          : "",
        nationaliteAutre:
          profile.nationalite &&
          !NATIONALITY_OPTIONS.includes(
            profile.nationalite as (typeof NATIONALITY_OPTIONS)[number],
          )
            ? profile.nationalite
            : "",
        niveauEtudes: profile.niveauEtudes,
        dernierDiplome: profile.dernierDiplome,
        filiere: profile.filiere ?? "",
        moyenneDernierDiplome: profile.moyenneDernierDiplome?.toString() ?? "",
        moyenneBac: profile.moyenneBac?.toString() ?? "",
        systemeNotation: resolveGradingScale(profile.systemeNotation),
        activiteEnCours: profile.activiteEnCours,
        niveauAnglais: profile.niveauAnglais,
        statutParental: profile.statutParental,
        anneesExperience: profile.anneesExperience?.toString() ?? "",
        domaineProfessionnel: profile.domaineProfessionnel ?? "",
        certificatLangue: profile.certificatLangue,
        passeport: profile.passeport ? "oui" : "non",
        documents: profile.documents,
      });
      setNiveauManuallySet(true);
      setHydrated(true);
      return;
    }

    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      const savedStep = sessionStorage.getItem(STEP_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ProfileFormState;
        setForm({ ...emptyForm, ...parsed, documents: parsed.documents ?? [] });
      } else if (user) {
        setForm((f) => ({
          ...f,
          nom: user.nom,
          postNom: user.postNom,
          prenom: user.prenom,
        }));
      }
      if (savedStep) {
        const n = Number(savedStep);
        if (n >= 1 && n <= 3) setStep(n);
      }
    } catch {
      if (user) {
        setForm((f) => ({
          ...f,
          nom: user.nom,
          postNom: user.postNom,
          prenom: user.prenom,
        }));
      }
    }
    setHydrated(true);
  }, [profile, user]);

  useEffect(() => {
    if (!hydrated || profile || !canEdit) return;
    // Conserve le brouillon + l'étape au F5 (sessionStorage)
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(form));
      sessionStorage.setItem(STEP_KEY, String(step));
    } catch {
      /* ignore */
    }
  }, [form, step, hydrated, profile, canEdit]);

  useEffect(() => {
    if (niveauManuallySet || !form.dernierDiplome || !form.activiteEnCours) return;
    const suggested = suggestEducationLevel(form.dernierDiplome, form.activiteEnCours);
    setForm((f) => ({ ...f, niveauEtudes: suggested }));
  }, [form.dernierDiplome, form.activiteEnCours, niveauManuallySet]);

  const age = form.dateNaissance ? calculateAge(form.dateNaissance) : null;

  const toggleDocument = (doc: string) => {
    setForm((f) => ({
      ...f,
      documents: f.documents.includes(doc)
        ? f.documents.filter((d) => d !== doc)
        : [...f.documents, doc],
    }));
  };

  const validateStep = (current: number): string | null => {
    if (current === 1) {
      if (!form.nom.trim() || !form.postNom.trim() || !form.prenom.trim()) {
        return "Veuillez renseigner nom, post-nom et prénom.";
      }
      if (!form.dateNaissance) return "Veuillez indiquer votre date de naissance.";
      if (!form.nationalite) return "Veuillez indiquer votre nationalité.";
      if (form.nationalite === "Autre" && !form.nationaliteAutre.trim()) {
        return "Veuillez préciser votre nationalité.";
      }
      return null;
    }

    if (current === 2) {
      if (!form.dernierDiplome || !form.activiteEnCours || !form.niveauEtudes) {
        return "Veuillez renseigner diplôme, activité et niveau d'études.";
      }
      if (!isPrimary && !form.filiere.trim()) {
        return "Veuillez indiquer votre filière.";
      }
      if (!isPrimary && !form.moyenneDernierDiplome) {
        return "Veuillez indiquer la moyenne de votre dernier diplôme.";
      }
      if (!isPrimary && !isBac && !form.moyenneBac) {
        return "Veuillez indiquer votre moyenne au bac.";
      }
      const scale = resolveGradingScale(form.systemeNotation);
      const max = gradingScaleMax(scale);
      if (!isPrimary && form.moyenneDernierDiplome) {
        const v = parseFloat(form.moyenneDernierDiplome);
        if (!Number.isFinite(v) || v < 0 || v > max) {
          return `La moyenne du dernier diplôme doit être entre 0 et ${max}.`;
        }
      }
      if (!isPrimary && !isBac && form.moyenneBac) {
        const v = parseFloat(form.moyenneBac);
        if (!Number.isFinite(v) || v < 0 || v > max) {
          return `La moyenne au bac doit être entre 0 et ${max}.`;
        }
      }
      if (isTravailleur) {
        if (!form.anneesExperience) return "Indiquez vos années d'expérience.";
        if (!form.domaineProfessionnel.trim()) return "Indiquez votre domaine professionnel.";
      }
      return null;
    }

    if (current === 3) {
      if (!form.niveauAnglais || !form.statutParental || !form.passeport) {
        return "Veuillez renseigner anglais, statut parental et passeport.";
      }
      return null;
    }

    return null;
  };

  const goNext = () => {
    setError("");
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const goBack = () => {
    setError("");
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!canEdit) {
      setError(
        "La mise à jour du profil n'est possible qu'après 1 mois et avec un abonnement actif.",
      );
      return;
    }

    for (const s of [1, 2, 3]) {
      const err = validateStep(s);
      if (err) {
        setStep(s);
        setError(err);
        return;
      }
    }

    const resolvedNationalite =
      form.nationalite === "Autre" ? form.nationaliteAutre.trim() : form.nationalite;

    const candidateProfile: CandidateProfile = {
      nom: form.nom.trim(),
      postNom: form.postNom.trim(),
      prenom: form.prenom.trim(),
      dateNaissance: form.dateNaissance,
      age: age ?? 0,
      nationalite: resolvedNationalite,
      niveauEtudes: form.niveauEtudes as EducationLevel,
      dernierDiplome: form.dernierDiplome as DiplomaLevel,
      filiere: isPrimary ? undefined : form.filiere || undefined,
      moyenneDernierDiplome: isPrimary
        ? undefined
        : parseFloat(form.moyenneDernierDiplome) || undefined,
      moyenneBac: isBac
        ? parseFloat(form.moyenneDernierDiplome) || undefined
        : parseFloat(form.moyenneBac) || undefined,
      systemeNotation: resolveGradingScale(form.systemeNotation),
      activiteEnCours: form.activiteEnCours as ActivityStatus,
      niveauAnglais: form.niveauAnglais as CandidateProfile["niveauAnglais"],
      statutParental: form.statutParental as CandidateProfile["statutParental"],
      anneesExperience: isTravailleur ? parseInt(form.anneesExperience) || 0 : undefined,
      domaineProfessionnel: isTravailleur ? form.domaineProfessionnel : undefined,
      certificatLangue: form.certificatLangue,
      passeport: form.passeport === "oui",
      documents: form.documents,
      createdAt: profile?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setSubmitting(true);
    try {
      await saveProfile(candidateProfile);
      sessionStorage.removeItem(DRAFT_KEY);
      sessionStorage.removeItem(STEP_KEY);
      if (isEditing) {
        setEditMode(false);
      } else {
        router.push("/tableau-de-bord");
      }
    } catch {
      setError("Enregistrement impossible. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedLevel = EDUCATION_LEVEL_OPTIONS.find((o) => o.value === form.niveauEtudes);
  const currentStepMeta = STEPS[step - 1]!;

  if (!hydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-muted">Chargement du profil…</p>
      </div>
    );
  }

  // Vue lecture (style dashboard) quand le profil existe déjà
  if (profile && user && !editMode) {
    return (
      <ProfileOverview
        user={user}
        profile={profile}
        canEdit={canEdit}
        onEdit={() => setEditMode(true)}
      />
    );
  }

  const heroSubtitle =
    selectedLevel?.label ||
    (isEditing ? "Mise à jour du profil candidat" : "Création du profil candidat");

  return (
    <div className="space-y-5 sm:space-y-6">
      <ProfileHero
        profile={{
          nom: form.nom || user?.nom || "",
          prenom: form.prenom || user?.prenom || "",
          postNom: form.postNom || user?.postNom || "",
        }}
        email={user?.email}
        subtitle={heroSubtitle}
        completion={wizardCompletion}
        hint={`Étape ${step}/3 — ${currentStepMeta.short}`}
      />

      {!isEditing && (
        <div className="rounded-2xl border border-ship-orange/25 bg-ship-orange/5 px-4 py-4 sm:px-5">
          <p className="text-sm font-bold text-foreground">Compte ≠ Profil</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Votre compte (<strong className="text-foreground">{user?.email}</strong>) sert à vous
            connecter. Ce formulaire crée votre{" "}
            <strong className="text-foreground">profil candidat</strong> pour le matching des
            bourses.
          </p>
        </div>
      )}

      <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-foreground">
              {isEditing ? "Modifier mon profil" : "Créer mon profil"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {currentStepMeta.title} — {currentStepMeta.short}
            </p>
          </div>
          {isEditing && (
            <button
              type="button"
              onClick={() => setEditMode(false)}
              className="text-sm font-semibold text-aksanti-red hover:underline"
            >
              Annuler
            </button>
          )}
        </div>

        <StepIndicator step={step} />

        {isEditing && !canEdit && (
          <div className="mt-4">
            <Alert type="warning">
              Mise à jour possible uniquement après 1 mois avec abonnement actif.{" "}
              {!hasActiveSubscription && (
                <Link href="/abonnement" className="font-semibold underline">
                  Souscrire
                </Link>
              )}
            </Alert>
          </div>
        )}

        {error && (
          <div className="mt-4">
            <Alert type="error">{error}</Alert>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 min-w-0 space-y-6 overflow-x-hidden">
          {step === 1 && (
            <fieldset className="space-y-4 rounded-xl border border-border bg-surface/50 p-4 sm:p-5">
              <legend className="px-2 text-sm font-bold text-foreground">Identité</legend>

              <div className="grid min-w-0 gap-4 sm:grid-cols-3">
                <FormField label="Nom" required>
                  <Input
                    value={form.nom}
                    onChange={(e) => setForm({ ...form, nom: e.target.value })}
                    required
                    disabled={!canEdit}
                    autoComplete="family-name"
                  />
                </FormField>
                <FormField label="Post nom" required>
                  <Input
                    value={form.postNom}
                    onChange={(e) => setForm({ ...form, postNom: e.target.value })}
                    required
                    disabled={!canEdit}
                  />
                </FormField>
                <FormField label="Prénom" required>
                  <Input
                    value={form.prenom}
                    onChange={(e) => setForm({ ...form, prenom: e.target.value })}
                    required
                    disabled={!canEdit}
                    autoComplete="given-name"
                  />
                </FormField>
              </div>

              <FormField label="Date de naissance" required>
                <Input
                  type="date"
                  value={form.dateNaissance}
                  onChange={(e) => setForm({ ...form, dateNaissance: e.target.value })}
                  required
                  disabled={!canEdit}
                  max={new Date().toISOString().split("T")[0]}
                />
              </FormField>

              {age !== null && (
                <p className="text-sm text-muted">
                  Âge calculé : <strong className="text-foreground">{age} ans</strong>
                </p>
              )}

              <FormField
                label="Nationalité"
                required
                hint="Certaines bourses sont réservées à des pays ou régions précises"
              >
                <Select
                  value={form.nationalite}
                  onChange={(e) => setForm({ ...form, nationalite: e.target.value })}
                  required
                  disabled={!canEdit}
                >
                  <option value="">Sélectionner...</option>
                  {NATIONALITY_OPTIONS.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </Select>
              </FormField>

              {form.nationalite === "Autre" && (
                <FormField label="Précisez votre nationalité" required>
                  <Input
                    value={form.nationaliteAutre}
                    onChange={(e) => setForm({ ...form, nationaliteAutre: e.target.value })}
                    placeholder="Ex. Zambie, Tanzanie..."
                    required
                    disabled={!canEdit}
                  />
                </FormField>
              )}
            </fieldset>
          )}

          {step === 2 && (
            <fieldset className="space-y-4 rounded-xl border-2 border-ship-orange/30 bg-ship-orange/5 p-4 sm:p-5">
              <legend className="px-2 text-sm font-bold text-ship-orange-dark">
                Parcours scolaire (critère principal de filtrage)
              </legend>

              <FormField label="Dernier diplôme obtenu" required>
                <Select
                  value={form.dernierDiplome}
                  onChange={(e) => {
                    setNiveauManuallySet(false);
                    setForm({ ...form, dernierDiplome: e.target.value as DiplomaLevel });
                  }}
                  required
                  disabled={!canEdit}
                >
                  <option value="">Sélectionner...</option>
                  {DIPLOMA_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Activité en cours" required>
                <Select
                  value={form.activiteEnCours}
                  onChange={(e) => {
                    setNiveauManuallySet(false);
                    setForm({ ...form, activiteEnCours: e.target.value as ActivityStatus });
                  }}
                  required
                  disabled={!canEdit}
                >
                  <option value="">Sélectionner...</option>
                  {ACTIVITY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                label="Niveau d'études actuel"
                required
                hint="Auto-suggéré selon diplôme et activité, modifiable si besoin"
              >
                <Select
                  value={form.niveauEtudes}
                  onChange={(e) => {
                    setNiveauManuallySet(true);
                    setForm({ ...form, niveauEtudes: e.target.value as EducationLevel });
                  }}
                  required
                  disabled={!canEdit}
                >
                  <option value="">Sélectionner...</option>
                  {EDUCATION_LEVEL_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}, {o.isced}
                    </option>
                  ))}
                </Select>
              </FormField>

              {selectedLevel && (
                <p className="rounded-lg bg-white px-4 py-3 text-sm text-muted">
                  <strong>{selectedLevel.label}</strong>. {selectedLevel.description}
                </p>
              )}

              {!isPrimary && (
                <>
                  <FormField label="Filière suivie" required>
                    <Input
                      value={form.filiere}
                      onChange={(e) => setForm({ ...form, filiere: e.target.value })}
                      required
                      disabled={!canEdit}
                    />
                  </FormField>

                  <FormField
                    label="Système de notation"
                    required
                    hint="Choisissez l'échelle de votre relevé de notes, puis saisissez les moyennes telles quelles."
                  >
                    <Select
                      value={form.systemeNotation}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          systemeNotation: e.target.value as GradingScale,
                        })
                      }
                      required
                      disabled={!canEdit}
                    >
                      {GRADING_SCALE_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </Select>
                  </FormField>

                  <FormField
                    label={`Moyenne obtenue au dernier diplôme (/${gradeMax})`}
                    required
                    hint="Indiquez la note telle qu'elle figure sur votre relevé."
                  >
                    <Input
                      type="number"
                      min="0"
                      max={gradeMax}
                      step={gradeStep}
                      value={form.moyenneDernierDiplome}
                      onChange={(e) =>
                        setForm({ ...form, moyenneDernierDiplome: e.target.value })
                      }
                      required
                      disabled={!canEdit}
                    />
                  </FormField>
                </>
              )}

              <FormField
                label={`Moyenne obtenue au bac (/${gradeMax})`}
                required={!isBac && !isPrimary}
                hint={
                  isBac
                    ? "Verrouillé : le bac est votre dernier diplôme"
                    : isPrimary
                      ? undefined
                      : "Indiquez la note telle qu'elle figure sur votre relevé."
                }
              >
                <Input
                  type="number"
                  min="0"
                  max={gradeMax}
                  step={gradeStep}
                  value={isBac ? form.moyenneDernierDiplome : form.moyenneBac}
                  onChange={(e) => setForm({ ...form, moyenneBac: e.target.value })}
                  disabled={!canEdit || isBac}
                  required={!isBac && !isPrimary}
                />
              </FormField>

              {isTravailleur && (
                <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                  <FormField label="Années d'expérience professionnelle" required>
                    <Input
                      type="number"
                      min="0"
                      value={form.anneesExperience}
                      onChange={(e) => setForm({ ...form, anneesExperience: e.target.value })}
                      required
                      disabled={!canEdit}
                    />
                  </FormField>
                  <FormField label="Domaine professionnel" required>
                    <Input
                      value={form.domaineProfessionnel}
                      onChange={(e) =>
                        setForm({ ...form, domaineProfessionnel: e.target.value })
                      }
                      required
                      disabled={!canEdit}
                    />
                  </FormField>
                </div>
              )}
            </fieldset>
          )}

          {step === 3 && (
            <fieldset className="space-y-4 rounded-xl border border-border bg-surface/40 p-4 sm:p-5">
              <legend className="px-2 text-sm font-bold text-foreground">
                Éligibilité & documents
              </legend>

              <FormField label="Niveau d'anglais" required>
                <Select
                  value={form.niveauAnglais}
                  onChange={(e) => setForm({ ...form, niveauAnglais: e.target.value })}
                  required
                  disabled={!canEdit}
                >
                  <option value="">Sélectionner...</option>
                  {ENGLISH_LEVEL_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Statut parental" required>
                <Select
                  value={form.statutParental}
                  onChange={(e) => setForm({ ...form, statutParental: e.target.value })}
                  required
                  disabled={!canEdit}
                >
                  <option value="">Sélectionner...</option>
                  {PARENTAL_STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Certificat de langue" required>
                <Select
                  value={form.certificatLangue}
                  onChange={(e) => setForm({ ...form, certificatLangue: e.target.value })}
                  required
                  disabled={!canEdit}
                >
                  {LANGUAGE_CERTIFICATES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Passeport" required>
                <Select
                  value={form.passeport}
                  onChange={(e) => setForm({ ...form, passeport: e.target.value })}
                  required
                  disabled={!canEdit}
                >
                  <option value="">Sélectionner...</option>
                  <option value="oui">Oui</option>
                  <option value="non">Non</option>
                </Select>
              </FormField>

              <FormField label="Documents à votre possession">
                <div id="documents" className="grid gap-2 sm:grid-cols-2">
                  {DOCUMENT_OPTIONS.map((doc) => (
                    <label
                      key={doc}
                      className="flex items-start gap-2 rounded-lg border border-border bg-white p-3 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={form.documents.includes(doc)}
                        onChange={() => toggleDocument(doc)}
                        disabled={!canEdit}
                        className="mt-0.5 accent-aksanti-red"
                      />
                      <span>{doc}</span>
                    </label>
                  ))}
                </div>
              </FormField>
            </fieldset>
          )}

          {canEdit && (
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              {step > 1 ? (
                <Button type="button" variant="outline" onClick={goBack} disabled={submitting}>
                  Précédent
                </Button>
              ) : (
                <span />
              )}

              {step < 3 ? (
                <Button type="button" onClick={goNext} className="w-full sm:w-auto sm:min-w-[10rem]">
                  Continuer
                </Button>
              ) : (
                <Button
                  type="submit"
                  className="w-full sm:w-auto sm:min-w-[14rem]"
                  disabled={submitting}
                >
                  {submitting
                    ? "Enregistrement…"
                    : isEditing
                      ? "Mettre à jour le profil"
                      : "Enregistrer mon profil"}
                </Button>
              )}
            </div>
          )}
        </form>
      </div>

      <div className="flex justify-center border-t border-border pt-5 sm:justify-start">
        <ProfileLogoutButton />
      </div>
    </div>
  );
}

export default function ProfilPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-surface py-8 sm:py-10">
        <div className="mx-auto min-w-0 max-w-5xl px-3 sm:px-6">
          <RequireAuth requireVerified>
            <ProfileForm />
          </RequireAuth>
        </div>
      </main>
    </>
  );
}
