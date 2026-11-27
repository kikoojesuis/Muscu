import type { ModuleManifest } from "../types";

export const nutritionModule = {
  id: "nutrition",
  label: "Calories",
  href: "/calories",
  tables: ["food_entries"],
} as const satisfies ModuleManifest;

export type { FoodEntry, FoodEntryInsert } from "./types";
export { getDailyCalories, getDayTotals } from "./server/queries";
export { NutritionPanel } from "./components/nutrition-panel";
