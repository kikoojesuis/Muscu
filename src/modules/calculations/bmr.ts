import { dayNumber } from "./days.ts";
import { type Estimate, withRelativeMargin } from "./estimate.ts";
import { assertInRange } from "./validate.ts";

export type Sex = "male" | "female";
export type BodyProfile = { weightKg: number; heightCm: number; age: number; sex: Sex };

/**
 * Mifflin-St Jeor prédit le métabolisme de repos mesuré à ±10 % près
 * chez la majorité des adultes (Frankenfield et al., 2005, J Am Diet Assoc).
 */
export const MIFFLIN_ST_JEOR_MARGIN = 0.1;

/** Âge en années révolues au jour donné. */
export function ageOn(birthDate: string, day: string): number {
  if (dayNumber(birthDate) > dayNumber(day)) throw new RangeError(`Date de naissance après le ${day}`);
  const [by, bm, bd] = birthDate.split("-").map(Number);
  const [y, m, d] = day.split("-").map(Number);
  const hadBirthday = m > bm || (m === bm && d >= bd);
  return y - by - (hadBirthday ? 0 : 1);
}

/** Mifflin-St Jeor (1990) : 10 × poids + 6,25 × taille − 5 × âge + 5 (homme) ou − 161 (femme). */
export function mifflinStJeor({ weightKg, heightCm, age, sex }: BodyProfile): number {
  assertInRange(weightKg, "Poids", 20, 400);
  assertInRange(heightCm, "Taille", 80, 260);
  assertInRange(age, "Âge", 10, 120);
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);
}

/** Métabolisme de base en kcal/jour, avec sa marge d'erreur. */
export function basalMetabolicRate(profile: BodyProfile): Estimate {
  return withRelativeMargin(mifflinStJeor(profile), MIFFLIN_ST_JEOR_MARGIN);
}
