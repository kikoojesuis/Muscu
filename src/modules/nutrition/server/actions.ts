"use server";

import { refresh } from "next/cache";

import { requireUser } from "@/lib/auth";
import { formatDay } from "@/lib/dates";
import { dbFailure, FormReader, type ActionState } from "@/lib/forms";

import { MEALS } from "../lib/meals";

export async function addFoodEntry(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const form = new FormReader(formData);

  const entry = {
    eaten_on: form.date("eaten_on", { label: "Date", required: true }),
    meal: form.choice("meal", MEALS, { label: "Repas", required: true }),
    name: form.text("name", { label: "Nom", max: 120, required: true }),
    calories: form.number("calories", { label: "Calories", min: 0, max: 10000, integer: true, required: true }),
    protein_g: form.number("protein_g", { label: "Protéines", min: 0, max: 1000 }),
    carbs_g: form.number("carbs_g", { label: "Glucides", min: 0, max: 1000 }),
    fat_g: form.number("fat_g", { label: "Lipides", min: 0, max: 1000 }),
  };
  if (!form.valid) return form.failure();

  // user_id est rempli par défaut avec auth.uid() ; la RLS refuse tout autre id.
  const { error } = await supabase.from("food_entries").insert({
    ...entry,
    eaten_on: entry.eaten_on!,
    meal: entry.meal!,
    name: entry.name!,
    calories: entry.calories!,
  });
  if (error) return dbFailure(error);

  refresh();
  return { ok: true, message: `« ${entry.name} » ajouté (${formatDay(entry.eaten_on!)}).` };
}

export async function deleteFoodEntry(id: string): Promise<void> {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("food_entries").delete().eq("id", id);
  if (error) throw new Error(`Suppression impossible : ${error.message}`);
  refresh();
}
