import { type Estimate, withRelativeMargin } from "./estimate.ts";
import { assertInRange } from "./validate.ts";

/** Au-delà de ce nombre de reps, Epley n'est plus fiable : pas d'estimation. */
export const EPLEY_MAX_REPS = 15;

/** Epley (1985) : 1RM = charge × (1 + reps / 30). Une seule répétition : la charge elle-même. */
export function epley(weightKg: number, reps: number): number {
  assertInRange(weightKg, "Charge", 0, 1000);
  assertInRange(reps, "Répétitions", 1, 1000);
  if (!Number.isInteger(reps)) throw new RangeError(`Répétitions invalides : ${reps}`);
  return reps === 1 ? weightKg : weightKg * (1 + reps / 30);
}

/**
 * Marge d'erreur selon les reps : ~5 % jusqu'à 10, ~10 % au-delà
 * (la précision chute avec les reps : LeSuer et al., 1997 ; Reynolds et al., 2006).
 */
export function oneRepMaxMargin(reps: number): number {
  if (reps === 1) return 0;
  return reps <= 10 ? 0.05 : 0.1;
}

/** 1RM estimé, ou null si la série ne le permet pas (poids du corps, trop de reps). */
export function estimateOneRepMax(weightKg: number, reps: number): Estimate | null {
  if (!(weightKg > 0) || !Number.isInteger(reps) || reps < 1 || reps > EPLEY_MAX_REPS) return null;
  return withRelativeMargin(epley(weightKg, reps), oneRepMaxMargin(reps));
}

export type SetInput = { reps: number; weightKg: number };
export type OneRepMax = Estimate & { fromSet: SetInput };

/** Meilleur 1RM estimé parmi des séries. */
export function bestOneRepMax(sets: readonly SetInput[]): OneRepMax | null {
  let best: OneRepMax | null = null;
  for (const set of sets) {
    const estimate = estimateOneRepMax(set.weightKg, set.reps);
    if (estimate && (!best || estimate.value > best.value)) best = { ...estimate, fromSet: set };
  }
  return best;
}
