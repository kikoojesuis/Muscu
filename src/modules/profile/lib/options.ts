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
