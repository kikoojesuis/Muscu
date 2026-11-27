export const SEXES = ["male", "female"] as const;
export type Sex = (typeof SEXES)[number];

export const GOALS = ["lose_fat", "maintain", "gain_muscle"] as const;
export type Goal = (typeof GOALS)[number];

export const SEX_OPTIONS = [
  { value: "male", label: "Homme" },
  { value: "female", label: "Femme" },
] as const satisfies readonly { value: Sex; label: string }[];

export const GOAL_OPTIONS = [
  { value: "lose_fat", label: "Perdre du gras" },
  { value: "maintain", label: "Maintenir" },
  { value: "gain_muscle", label: "Prendre du muscle" },
] as const satisfies readonly { value: Goal; label: string }[];

/** Activité de la vie quotidienne, hors séances (comptées à part dans la dépense). */
export const ACTIVITY_LEVELS = ["sedentary", "light", "moderate", "active", "very_active"] as const;
export type ActivityLevel = (typeof ACTIVITY_LEVELS)[number];

export const ACTIVITY_OPTIONS = [
  { value: "sedentary", label: "Sédentaire : assis, moins de 5 000 pas" },
  { value: "light", label: "Légère : 5 000 à 7 500 pas" },
  { value: "moderate", label: "Modérée : 7 500 à 10 000 pas" },
  { value: "active", label: "Active : plus de 10 000 pas, debout" },
  { value: "very_active", label: "Très active : travail physique" },
] as const satisfies readonly { value: ActivityLevel; label: string }[];
