import type { CandidateProfile } from "@/lib/types";

/** Champs qui comptent pour le % de complétion du profil candidat. */
const COMPLETION_CHECKS: Array<(p: CandidateProfile) => boolean> = [
  (p) => Boolean(p.nom?.trim()),
  (p) => Boolean(p.postNom?.trim()),
  (p) => Boolean(p.prenom?.trim()),
  (p) => Boolean(p.dateNaissance),
  (p) => Boolean(p.nationalite?.trim()),
  (p) => Boolean(p.dernierDiplome),
  (p) => Boolean(p.activiteEnCours),
  (p) => Boolean(p.niveauEtudes),
  (p) => p.dernierDiplome === "certificat_primaire" || Boolean(p.filiere?.trim()),
  (p) =>
    p.dernierDiplome === "certificat_primaire" ||
    typeof p.moyenneDernierDiplome === "number",
  (p) => Boolean(p.niveauAnglais),
  (p) => Boolean(p.statutParental),
  (p) => Boolean(p.certificatLangue),
  (p) => typeof p.passeport === "boolean",
  (p) => Array.isArray(p.documents) && p.documents.length > 0,
];

export function computeProfileCompletion(profile: CandidateProfile | null | undefined): number {
  if (!profile) return 0;
  const done = COMPLETION_CHECKS.filter((check) => check(profile)).length;
  return Math.round((done / COMPLETION_CHECKS.length) * 100);
}

/** Progression pendant le wizard (champs formulaire bruts). */
export function computeFormCompletion(form: {
  nom: string;
  postNom: string;
  prenom: string;
  dateNaissance: string;
  nationalite: string;
  nationaliteAutre: string;
  niveauEtudes: string;
  dernierDiplome: string;
  filiere: string;
  moyenneDernierDiplome: string;
  activiteEnCours: string;
  niveauAnglais: string;
  statutParental: string;
  certificatLangue: string;
  passeport: string;
  documents: string[];
}): number {
  const isPrimary = form.dernierDiplome === "certificat_primaire";
  const checks = [
    Boolean(form.nom.trim()),
    Boolean(form.postNom.trim()),
    Boolean(form.prenom.trim()),
    Boolean(form.dateNaissance),
    Boolean(form.nationalite) &&
      (form.nationalite !== "Autre" || Boolean(form.nationaliteAutre.trim())),
    Boolean(form.dernierDiplome),
    Boolean(form.activiteEnCours),
    Boolean(form.niveauEtudes),
    isPrimary || Boolean(form.filiere.trim()),
    isPrimary || Boolean(form.moyenneDernierDiplome),
    Boolean(form.niveauAnglais),
    Boolean(form.statutParental),
    Boolean(form.certificatLangue),
    Boolean(form.passeport),
    form.documents.length > 0,
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}

export function profileInitials(nom: string, prenom: string): string {
  const a = prenom.trim().charAt(0);
  const b = nom.trim().charAt(0);
  return `${a}${b}`.toUpperCase() || "?";
}
