"use server";

import { refresh } from "next/cache";

import { requireUser } from "@/lib/auth";
import { todayISO } from "@/lib/dates";
import { dbFailure, FormReader, type ActionState } from "@/lib/forms";

import { ACTIVITY_LEVELS, GOALS, SEXES } from "../lib/options";

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const form = new FormReader(formData);

  const values = {
    height_cm: form.number("height_cm", { label: "Taille", min: 80, max: 260 }),
    birth_date: form.date("birth_date", { label: "Date de naissance" }),
    sex: form.choice("sex", SEXES, { label: "Sexe" }),
    goal: form.choice("goal", GOALS, { label: "Objectif" }),
    activity_level: form.choice("activity_level", ACTIVITY_LEVELS, { label: "Activité", required: true }),
    target_weight_kg: form.number("target_weight_kg", { label: "Poids cible", min: 25, max: 400 }),
  };

  if (values.birth_date && (values.birth_date <= "1900-01-01" || values.birth_date > todayISO())) {
    form.errors.birth_date = "Date de naissance : date invalide.";
  }
  const { activity_level, ...rest } = values;
  if (!form.valid || !activity_level) return form.failure();

  // upsert : le profil est créé à l'inscription, mais on reste robuste s'il manque.
  const { error } = await supabase.from("profiles").upsert({ id: userId, ...rest, activity_level });
  if (error) return dbFailure(error);

  refresh();
  return { ok: true, message: "Profil enregistré." };
}
