import type { Estimate } from "./estimate.ts";
import { assertInRange } from "./validate.ts";

/**
 * MET de la musculation (Compendium of Physical Activities, Ainsworth et al., 2011) :
 * 3,5 pour un circuit léger (code 02054), 5,0 pour un effort modéré (02052),
 * 6,0 pour un effort intense (02050). L'écart sert de marge d'erreur.
 */
export const STRENGTH_TRAINING_MET: Estimate = { value: 5, low: 3.5, high: 6 };

/** kcal = MET × poids (kg) × durée (h). */
export function metCalories(met: number, weightKg: number, durationMin: number): number {
  assertInRange(met, "MET", 0, 25);
  assertInRange(weightKg, "Poids", 20, 400);
  assertInRange(durationMin, "Durée", 0, 600);
  return (met * weightKg * durationMin) / 60;
}

function fromMet(met: Estimate, weightKg: number, durationMin: number, restMet: number): Estimate {
  const kcal = (m: number) => metCalories(m - restMet, weightKg, durationMin);
  return { value: kcal(met.value), low: kcal(met.low), high: kcal(met.high) };
}

/** Dépense brute de la séance : MET × poids × durée. */
export function sessionExpenditure(weightKg: number, durationMin: number, met = STRENGTH_TRAINING_MET): Estimate {
  return fromMet(met, weightKg, durationMin, 0);
}

/**
 * Dépense nette : (MET − 1) × poids × durée. Pendant la séance, la part
 * « repos » (1 MET) est déjà comptée dans le métabolisme de base.
 */
export function netSessionExpenditure(weightKg: number, durationMin: number, met = STRENGTH_TRAINING_MET): Estimate {
  return fromMet(met, weightKg, durationMin, 1);
}
