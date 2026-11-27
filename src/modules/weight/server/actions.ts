"use server";

import { refresh } from "next/cache";

import { requireUser } from "@/lib/auth";
import { formatDay, formatNumber, todayISO } from "@/lib/dates";
import { dbFailure, FormReader, type ActionState } from "@/lib/forms";

import { MEASUREMENT_FIELDS, type MeasurementName } from "../lib/measurements";

function checkNotFuture(form: FormReader, name: string, value: string | null) {
  if (value && value > todayISO()) form.errors[name] = "Date : pas de saisie dans le futur.";
}

/** Une pesée par jour : une nouvelle saisie à la même date remplace l'ancienne. */
export async function saveWeight(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const form = new FormReader(formData);

  const measuredOn = form.date("measured_on", { label: "Date", required: true });
  const weight = form.number("weight_kg", { label: "Poids", min: 25, max: 400, required: true });
  const bodyFat = form.number("body_fat_pct", { label: "Masse grasse", min: 2, max: 70 });
  checkNotFuture(form, "measured_on", measuredOn);
  if (!form.valid || !measuredOn || weight === null) return form.failure();

  const { error } = await supabase
    .from("weight_entries")
    .upsert(
      { user_id: userId, measured_on: measuredOn, weight_kg: weight, body_fat_pct: bodyFat },
      { onConflict: "user_id,measured_on" },
    );
  if (error) return dbFailure(error);

  refresh();
  return { ok: true, message: `${formatNumber(weight)} kg enregistré (${formatDay(measuredOn)}).` };
}

export async function deleteWeight(id: string): Promise<void> {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("weight_entries").delete().eq("id", id);
  if (error) throw new Error(`Suppression impossible : ${error.message}`);
  refresh();
}

/** Une série de mensurations par jour ; au moins une valeur. */
export async function saveMeasurements(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const form = new FormReader(formData);

  const measuredOn = form.date("measured_on", { label: "Date", required: true });
  checkNotFuture(form, "measured_on", measuredOn);

  const values = {} as Record<MeasurementName, number | null>;
  for (const field of MEASUREMENT_FIELDS) {
    values[field.name] = form.number(field.name, field);
  }
  if (form.valid && Object.values(values).every((value) => value === null)) {
    return { ok: false, message: "Renseigne au moins une mensuration." };
  }
  if (!form.valid || !measuredOn) return form.failure();

  const { error } = await supabase
    .from("body_measurements")
    .upsert({ user_id: userId, measured_on: measuredOn, ...values }, { onConflict: "user_id,measured_on" });
  if (error) return dbFailure(error);

  refresh();
  return { ok: true, message: `Mensurations enregistrées (${formatDay(measuredOn)}).` };
}

export async function deleteMeasurement(id: string): Promise<void> {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("body_measurements").delete().eq("id", id);
  if (error) throw new Error(`Suppression impossible : ${error.message}`);
  refresh();
}
