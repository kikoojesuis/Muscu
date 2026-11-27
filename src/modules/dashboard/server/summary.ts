import "server-only";

import {
  addDays,
  dailyExpenditure,
  type EnergyProfile,
  isActivityLevel,
  movingAverage,
  projectWeight,
  summarizeDeficits,
} from "@/modules/calculations";
import { getDailyCalories } from "@/modules/nutrition";
import type { Profile } from "@/modules/profile";
import { getSessionDurations } from "@/modules/training";
import { getWeightsSince } from "@/modules/weight";

/** Période lue : le mois du bilan, plus la marge de la projection (28 jours). */
const HISTORY_DAYS = 31;

/**
 * Rassemble les données des autres modules et délègue tous les calculs
 * au module de calcul. Aucune formule ici.
 */
export async function getEnergySummary(today: string, profile: Profile | null) {
  const from = addDays(today, -HISTORY_DAYS);
  const [intakes, weights, sessions] = await Promise.all([
    getDailyCalories(from),
    getWeightsSince(from),
    getSessionDurations(from),
  ]);

  const missing = [
    !profile?.height_cm && "ta taille",
    !profile?.birth_date && "ta date de naissance",
    !profile?.sex && "ton sexe",
    weights.length === 0 && "une pesée",
  ].filter((item): item is string => Boolean(item));

  const energyProfile: EnergyProfile | null =
    profile?.height_cm && profile.birth_date && profile.sex && weights.length > 0
      ? {
          heightCm: profile.height_cm,
          birthDate: profile.birth_date,
          sex: profile.sex === "female" ? "female" : "male",
          activityLevel: isActivityLevel(profile.activity_level) ? profile.activity_level : "moderate",
        }
      : null;

  const energy = energyProfile
    ? {
        today: dailyExpenditure(energyProfile, weights, sessions, today),
        deficits: summarizeDeficits(
          today,
          intakes,
          (day) => dailyExpenditure(energyProfile, weights, sessions, day)?.total ?? null,
        ),
      }
    : null;

  const recentWeights = weights.filter((w) => w.day >= addDays(today, -28));
  return {
    missing,
    energy,
    trend: movingAverage(recentWeights).at(-1) ?? null,
    projection: projectWeight(weights, { today, targetKg: profile?.target_weight_kg ?? null }),
  };
}

export type EnergySummary = Awaited<ReturnType<typeof getEnergySummary>>;
