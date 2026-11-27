import { ageOn, basalMetabolicRate, type Sex } from "./bmr.ts";
import { dayNumber } from "./days.ts";
import { type Estimate, add } from "./estimate.ts";
import { type ActivityLevel, totalExpenditure } from "./expenditure.ts";
import { sessionExpenditure } from "./session.ts";

export type WeightPoint = { day: string; weightKg: number };
export type SessionRecord = { day: string; durationMin: number | null };
export type EnergyProfile = { heightCm: number; birthDate: string; sex: Sex; activityLevel: ActivityLevel };

/** Poids retenu pour un jour : dernière pesée à cette date ou avant, sinon la première après. */
export function weightOn(weights: readonly WeightPoint[], day: string): number | null {
  const target = dayNumber(day);
  let before: { n: number; kg: number } | null = null;
  let after: { n: number; kg: number } | null = null;
  for (const point of weights) {
    const n = dayNumber(point.day);
    if (n <= target && (!before || n > before.n)) before = { n, kg: point.weightKg };
    if (n > target && (!after || n < after.n)) after = { n, kg: point.weightKg };
  }
  return (before ?? after)?.kg ?? null;
}

export type DailyExpenditure = {
  weightKg: number;
  bmr: Estimate;
  /** Dépense brute des séances du jour. */
  sessions: Estimate;
  total: Estimate;
  /** Séances sans durée : impossibles à chiffrer, donc non comptées. */
  untimedSessions: number;
};

/** Dépense d'un jour donné, ou null s'il n'existe aucune pesée. */
export function dailyExpenditure(
  profile: EnergyProfile,
  weights: readonly WeightPoint[],
  sessions: readonly SessionRecord[],
  day: string,
): DailyExpenditure | null {
  const weightKg = weightOn(weights, day);
  if (weightKg === null) return null;

  const ofDay = sessions.filter((session) => session.day === day);
  const sessionsMin = ofDay.flatMap((session) => (session.durationMin ? [session.durationMin] : []));
  const bmr = basalMetabolicRate({
    weightKg,
    heightCm: profile.heightCm,
    age: ageOn(profile.birthDate, day),
    sex: profile.sex,
  });
  return {
    weightKg,
    bmr,
    sessions: add(...sessionsMin.map((minutes) => sessionExpenditure(weightKg, minutes))),
    total: totalExpenditure({ bmr, activityLevel: profile.activityLevel, weightKg, sessionsMin }),
    untimedSessions: ofDay.length - sessionsMin.length,
  };
}
