"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { todayISO } from "@/lib/dates";
import { dbFailure, FormReader, type ActionState } from "@/lib/forms";

function readWorkout(form: FormReader) {
  const values = {
    performed_on: form.date("performed_on", { label: "Date", required: true }),
    name: form.text("name", { label: "Nom", max: 80 }),
    duration_min: form.number("duration_min", { label: "Durée", min: 1, max: 600, integer: true }),
  };
  if (values.performed_on && values.performed_on > todayISO()) {
    form.errors.performed_on = "Date : pas de séance dans le futur.";
  }
  return values;
}

/** Crée la séance puis ouvre sa page pour y ajouter les exercices. */
export async function createWorkout(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const form = new FormReader(formData);
  const values = readWorkout(form);
  if (!form.valid || !values.performed_on) return form.failure();

  const { data, error } = await supabase
    .from("workouts")
    .insert({ ...values, performed_on: values.performed_on })
    .select("id")
    .single();
  if (error) return dbFailure(error);

  redirect(`/entrainement/${data.id}`);
}

export async function updateWorkout(
  workoutId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireUser();
  const form = new FormReader(formData);
  const values = readWorkout(form);
  if (!form.valid || !values.performed_on) return form.failure();

  const { error } = await supabase
    .from("workouts")
    .update({ ...values, performed_on: values.performed_on })
    .eq("id", workoutId);
  if (error) return dbFailure(error);

  refresh();
  return { ok: true, message: "Séance mise à jour." };
}

export async function deleteWorkout(workoutId: string): Promise<void> {
  const { supabase } = await requireUser();
  // Les séries partent avec la séance (on delete cascade).
  const { error } = await supabase.from("workouts").delete().eq("id", workoutId);
  if (error) throw new Error(`Suppression impossible : ${error.message}`);
  redirect("/entrainement");
}

/** Retrouve l'exercice par son nom (sans tenir compte de la casse) ou le crée. */
async function findOrCreateExercise(
  supabase: Awaited<ReturnType<typeof requireUser>>["supabase"],
  name: string,
): Promise<{ id: string } | { error: { code?: string; message: string } }> {
  const find = async () => {
    const { data, error } = await supabase.from("exercises").select("id, name");
    if (error) return { error };
    const key = name.toLocaleLowerCase("fr");
    const match = data.find((exercise) => exercise.name.toLocaleLowerCase("fr") === key);
    return match ? { id: match.id } : null;
  };

  const existing = await find();
  if (existing) return existing;

  const { data, error } = await supabase.from("exercises").insert({ name }).select("id").single();
  if (!error) return { id: data.id };
  // Créé entre-temps (double envoi) : l'index unique a refusé le doublon.
  if (error.code === "23505") return (await find()) ?? { error };
  return { error };
}

/** Ajoute N séries identiques d'un exercice à la séance. */
export async function addExerciseSets(
  workoutId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireUser();
  const form = new FormReader(formData);

  const name = form.text("exercise", { label: "Exercice", max: 80, required: true });
  const sets = form.number("sets", { label: "Séries", min: 1, max: 20, integer: true, required: true });
  const reps = form.number("reps", { label: "Reps", min: 1, max: 100, integer: true, required: true });
  const weight = form.number("weight_kg", { label: "Charge", min: 0, max: 1000, required: true });
  if (!form.valid || !name || sets === null || reps === null || weight === null) return form.failure();

  const exercise = await findOrCreateExercise(supabase, name);
  if ("error" in exercise) return dbFailure(exercise.error);

  const { data: last, error: lastError } = await supabase
    .from("workout_sets")
    .select("set_index")
    .eq("workout_id", workoutId)
    .order("set_index", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (lastError) return dbFailure(lastError);
  const start = (last?.set_index ?? 0) + 1;
  if (start + sets - 1 > 100) return { ok: false, message: "Séance complète : 100 séries maximum." };

  // La clé étrangère (workout_id, user_id) refuse une séance qui n'est pas la tienne.
  const { error } = await supabase.from("workout_sets").insert(
    Array.from({ length: sets }, (_, i) => ({
      workout_id: workoutId,
      exercise_id: exercise.id,
      set_index: start + i,
      reps,
      weight_kg: weight,
    })),
  );
  if (error) return dbFailure(error);

  refresh();
  return { ok: true, message: `${name} : ${sets} série${sets > 1 ? "s" : ""} ajoutée${sets > 1 ? "s" : ""}.` };
}

export async function deleteSet(setId: string): Promise<void> {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("workout_sets").delete().eq("id", setId);
  if (error) throw new Error(`Suppression impossible : ${error.message}`);
  refresh();
}

export async function removeExercise(workoutId: string, exerciseId: string): Promise<void> {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("workout_sets")
    .delete()
    .eq("workout_id", workoutId)
    .eq("exercise_id", exerciseId);
  if (error) throw new Error(`Suppression impossible : ${error.message}`);
  refresh();
}
