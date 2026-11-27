import "server-only";

import { requireUser } from "@/lib/auth";

import { sumMacros } from "../lib/meals";
import type { FoodEntry } from "../types";

export type RecentFood = Pick<
  FoodEntry,
  "name" | "meal" | "calories" | "protein_g" | "carbs_g" | "fat_g"
>;

/** Repas saisis un jour donné, dans l'ordre de saisie. */
export async function getFoodEntries(day: string): Promise<FoodEntry[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("food_entries")
    .select("*")
    .eq("eaten_on", day)
    .order("created_at");
  if (error) throw new Error(`Lecture des repas impossible : ${error.message}`);
  return data;
}

/** Derniers aliments distincts (par nom), les plus récents d'abord. */
export async function getRecentFoods(limit = 8): Promise<RecentFood[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("food_entries")
    .select("name, meal, calories, protein_g, carbs_g, fat_g")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error(`Lecture des derniers repas impossible : ${error.message}`);

  const seen = new Set<string>();
  const recent: RecentFood[] = [];
  for (const food of data) {
    const key = food.name.toLocaleLowerCase("fr");
    if (seen.has(key)) continue;
    seen.add(key);
    recent.push(food);
    if (recent.length === limit) break;
  }
  return recent;
}

/** Totaux du jour, pour le tableau de bord. */
export async function getDayTotals(day: string) {
  return sumMacros(await getFoodEntries(day));
}

/** Calories totales par jour depuis `from` (jours sans repas absents). */
export async function getDailyCalories(from: string): Promise<{ day: string; calories: number }[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("food_entries")
    .select("eaten_on, calories")
    .gte("eaten_on", from)
    .order("eaten_on");
  if (error) throw new Error(`Lecture des apports impossible : ${error.message}`);
  const byDay = new Map<string, number>();
  for (const entry of data) byDay.set(entry.eaten_on, (byDay.get(entry.eaten_on) ?? 0) + entry.calories);
  return [...byDay].map(([day, calories]) => ({ day, calories }));
}
