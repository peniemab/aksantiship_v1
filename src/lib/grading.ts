import type { GradingScale } from "./types";

export const DEFAULT_GRADING_SCALE: GradingScale = "sur_100";

/** Potentiel bourse selon la grille de correspondance internationale (base 100 RDC). */
export type AcademicPotential =
  | "tres_eleve"
  | "eleve"
  | "moyen"
  | "faible"
  | "tres_faible";

export const ACADEMIC_POTENTIAL_LABELS: Record<AcademicPotential, string> = {
  tres_eleve: "Très élevé (toutes bourses / mérite)",
  eleve: "Élevé (bourses au mérite)",
  moyen: "Moyen (bourses sociales / partenariats)",
  faible: "Faible (admissions surtout)",
  tres_faible: "Très faible",
};

export function resolveGradingScale(scale?: GradingScale | null): GradingScale {
  return scale ?? DEFAULT_GRADING_SCALE;
}

export function gradingScaleMax(scale: GradingScale): number {
  switch (scale) {
    case "sur_10":
      return 10;
    case "sur_20":
      return 20;
    case "gpa_4":
      return 4;
    case "sur_100":
    default:
      return 100;
  }
}

export function gradingScaleStep(_scale: GradingScale): string {
  return "0.01";
}

function lerp(x: number, x0: number, x1: number, y0: number, y1: number): number {
  if (x1 === x0) return y0;
  return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
}

/**
 * GPA / 4 → équivalent RDC % via la grille de correspondance
 * (pas de conversion linéaire GPA/4×100).
 *
 * 3.7–4.0 → 80–100 | 3.0–3.7 → 70–80 | 2.5–3.0 → 60–70 |
 * 2.0–2.5 → 50–60 | &lt; 2.0 → &lt; 50
 */
function gpaToRdcPercent(gpa: number): number {
  const v = Math.min(Math.max(gpa, 0), 4);
  if (v >= 3.7) return lerp(v, 3.7, 4.0, 80, 100);
  if (v >= 3.0) return lerp(v, 3.0, 3.7, 70, 80);
  if (v >= 2.5) return lerp(v, 2.5, 3.0, 60, 70);
  if (v >= 2.0) return lerp(v, 2.0, 2.5, 50, 60);
  return lerp(v, 0, 2.0, 0, 50);
}

/** Convertit une note brute vers un % base 100 RDC pour le matching. */
export function toPercent(value: number, scale?: GradingScale | null): number {
  const s = resolveGradingScale(scale);
  if (!Number.isFinite(value)) return 0;

  if (s === "gpa_4") {
    return Math.min(Math.max(gpaToRdcPercent(value), 0), 100);
  }

  const max = gradingScaleMax(s);
  if (max <= 0) return 0;
  const clamped = Math.min(Math.max(value, 0), max);
  return (clamped / max) * 100;
}

export function getAcademicPotential(rdcPercent: number): AcademicPotential {
  if (rdcPercent >= 80) return "tres_eleve";
  if (rdcPercent >= 70) return "eleve";
  if (rdcPercent >= 60) return "moyen";
  if (rdcPercent >= 50) return "faible";
  return "tres_faible";
}

/** Bonus de score matching selon le palier RDC. */
export function academicScoreBonus(rdcPercent: number): number {
  if (rdcPercent >= 80) return 15;
  if (rdcPercent >= 70) return 10;
  if (rdcPercent >= 60) return 5;
  return 0;
}

/** Affichage lisible : 8/10, 14/20, 72/100, 3.2/4. */
export function formatGrade(
  value: number | undefined | null,
  scale?: GradingScale | null,
): string {
  if (value == null || !Number.isFinite(value)) return "—";
  const s = resolveGradingScale(scale);
  const max = gradingScaleMax(s);
  const display =
    s === "gpa_4"
      ? value.toFixed(2).replace(/\.?0+$/, "")
      : Number.isInteger(value)
        ? String(value)
        : String(Number(value.toFixed(2)));
  return `${display}/${max === 4 ? "4" : max}`;
}
