import type { ModuleManifest } from "../types";

export const nutritionModule = {
  id: "nutrition",
  label: "Calories",
  href: "/calories",
  tables: ["food_entries"],
} as const satisfies ModuleManifest;

export type { FoodEntry, FoodEntryInsert } from "./types";
