export const MEALS = ["breakfast", "lunch", "dinner", "snack"] as const;
export type Meal = (typeof MEALS)[number];

export const MEAL_OPTIONS = [
  { value: "breakfast", label: "Petit-déjeuner" },
  { value: "lunch", label: "Déjeuner" },
  { value: "snack", label: "Collation" },
  { value: "dinner", label: "Dîner" },
] as const satisfies readonly { value: Meal; label: string }[];

export const MEAL_LABELS: Record<Meal, string> = Object.fromEntries(
  MEAL_OPTIONS.map((option) => [option.value, option.label]),
) as Record<Meal, string>;

/** Repas le plus probable selon l'heure locale, pour pré-remplir la liste. */
export function mealForHour(hour: number): Meal {
  if (hour < 11) return "breakfast";
  if (hour < 15) return "lunch";
  if (hour < 18) return "snack";
  return "dinner";
}

export type Macros = {
  calories: number;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
};

export type Totals = { calories: number; protein_g: number; carbs_g: number; fat_g: number };

export function sumMacros(entries: readonly Macros[]): Totals {
  return entries.reduce<Totals>(
    (total, entry) => ({
      calories: total.calories + entry.calories,
      protein_g: total.protein_g + (entry.protein_g ?? 0),
      carbs_g: total.carbs_g + (entry.carbs_g ?? 0),
      fat_g: total.fat_g + (entry.fat_g ?? 0),
    }),
    { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 },
  );
}
