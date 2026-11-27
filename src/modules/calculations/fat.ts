import { type Estimate, scale } from "./estimate.ts";

/**
 * Énergie d'un kilo de tissu adipeux (règle courante des 7 700 kcal).
 * Elle surestime la perte sur plusieurs mois, car la dépense baisse
 * avec le poids (Hall, 2008) : le résultat reste une estimation.
 */
export const KCAL_PER_KG_FAT = 7700;

/** Perte de gras estimée (kg) pour un déficit cumulé ; négative = prise. */
export function estimatedFatLoss(cumulativeDeficit: Estimate): Estimate {
  return scale(cumulativeDeficit, 1 / KCAL_PER_KG_FAT);
}
