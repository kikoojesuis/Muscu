import { type Estimate, add, scale } from "./estimate.ts";
import { netSessionExpenditure, STRENGTH_TRAINING_MET } from "./session.ts";

/**
 * Facteur d'activité de la vie quotidienne, HORS séances enregistrées
 * (elles sont ajoutées à part). 1,2 = travail assis, peu de marche.
 */
export const ACTIVITY_FACTORS = {
  sedentary: 1.2,
  light: 1.3,
  moderate: 1.4,
  active: 1.55,
  very_active: 1.7,
} as const;

export type ActivityLevel = keyof typeof ACTIVITY_FACTORS;

export function isActivityLevel(value: unknown): value is ActivityLevel {
  return typeof value === "string" && Object.hasOwn(ACTIVITY_FACTORS, value);
}

export type TotalExpenditureInput = {
  bmr: Estimate;
  activityLevel: ActivityLevel;
  weightKg: number;
  /** Durées des séances du jour, en minutes. */
  sessionsMin: readonly number[];
  met?: Estimate;
};

/** Dépense totale = métabolisme de base × activité + dépense nette des séances. */
export function totalExpenditure({
  bmr,
  activityLevel,
  weightKg,
  sessionsMin,
  met = STRENGTH_TRAINING_MET,
}: TotalExpenditureInput): Estimate {
  return add(
    scale(bmr, ACTIVITY_FACTORS[activityLevel]),
    ...sessionsMin.map((minutes) => netSessionExpenditure(weightKg, minutes, met)),
  );
}
