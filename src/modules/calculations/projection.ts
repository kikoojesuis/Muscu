import type { WeightPoint } from "./daily.ts";
import { addDays, dayNumber } from "./days.ts";
import { type Estimate, withAbsoluteMargin } from "./estimate.ts";
import { linearRegression, tQuantile975 } from "./regression.ts";

/** En dessous, une droite n'a pas de sens : deux points sont toujours parfaitement alignés. */
export const MIN_PROJECTION_POINTS = 3;
export const MIN_PROJECTION_SPAN_DAYS = 7;

export type TargetEta =
  | { status: "reached"; targetKg: number }
  | { status: "away"; targetKg: number }
  | { status: "on_track"; targetKg: number; day: string; earliest: string; latest: string | null };

export type WeightProjection = {
  points: number;
  spanDays: number;
  /** Poids de la droite aujourd'hui. */
  currentKg: number;
  /** Pente, avec intervalle de confiance à 95 %. */
  slopeKgPerWeek: Estimate;
  horizonDay: string;
  /** Poids prévu à l'horizon, avec intervalle de prédiction à 95 %. */
  weightAtHorizon: Estimate;
  target: TargetEta | null;
};

export type ProjectionOptions = {
  today: string;
  horizonDays?: number;
  /** Seules les pesées de cette fenêtre (en jours) comptent : la tendance récente. */
  windowDays?: number;
  targetKg?: number | null;
};

/** Projection linéaire du poids par régression sur les pesées récentes. Null si les données ne suffisent pas. */
export function projectWeight(
  weights: readonly WeightPoint[],
  { today, horizonDays = 30, windowDays = 28, targetKg = null }: ProjectionOptions,
): WeightProjection | null {
  const end = dayNumber(today);
  const recent = weights
    .map((w) => ({ x: dayNumber(w.day) - end, y: w.weightKg })) // x = 0 aujourd'hui
    .filter(({ x }) => x <= 0 && x > -windowDays);
  if (recent.length < MIN_PROJECTION_POINTS) return null;

  const xs = recent.map((p) => p.x);
  const spanDays = Math.max(...xs) - Math.min(...xs);
  if (spanDays < MIN_PROJECTION_SPAN_DAYS) return null;
  const fit = linearRegression(
    xs,
    recent.map((p) => p.y),
  );
  if (!fit) return null;

  const t = tQuantile975(fit.n - 2);
  const slopePerDay = withAbsoluteMargin(fit.slope, (t * fit.residualSE) / Math.sqrt(fit.sxx));
  const predictionMargin =
    t * fit.residualSE * Math.sqrt(1 + 1 / fit.n + (horizonDays - fit.meanX) ** 2 / fit.sxx);

  return {
    points: fit.n,
    spanDays,
    currentKg: fit.intercept,
    slopeKgPerWeek: { value: slopePerDay.value * 7, low: slopePerDay.low * 7, high: slopePerDay.high * 7 },
    horizonDay: addDays(today, horizonDays),
    weightAtHorizon: withAbsoluteMargin(fit.intercept + fit.slope * horizonDays, predictionMargin),
    target: targetKg == null ? null : targetEta(today, fit.intercept, slopePerDay, targetKg),
  };
}

/** Jours entiers nécessaires (arrondi au supérieur, sans bruit de virgule flottante). */
function daysToReach(gap: number, slopePerDay: number): number {
  return Math.ceil(gap / slopePerDay - 1e-9);
}

/** Écart sous lequel l'objectif est considéré comme atteint. */
export const REACHED_TOLERANCE_KG = 0.2;

/** Date d'atteinte de l'objectif, avec la plage due à l'incertitude de la pente (kg/jour). */
export function targetEta(today: string, currentKg: number, slopePerDay: Estimate, targetKg: number): TargetEta {
  const gap = targetKg - currentKg;
  if (Math.abs(gap) <= REACHED_TOLERANCE_KG) return { status: "reached", targetKg };
  if (slopePerDay.value * gap <= 0) return { status: "away", targetKg };

  // Pente la plus rapide et la plus lente dans la direction de l'objectif.
  const fastest = gap > 0 ? slopePerDay.high : slopePerDay.low;
  const slowest = gap > 0 ? slopePerDay.low : slopePerDay.high;
  return {
    status: "on_track",
    targetKg,
    day: addDays(today, daysToReach(gap, slopePerDay.value)),
    earliest: addDays(today, daysToReach(gap, fastest)),
    // Si la pente peut être nulle ou inverse, il n'y a pas de date « au plus tard ».
    latest: slowest * gap > 0 ? addDays(today, daysToReach(gap, slowest)) : null,
  };
}
