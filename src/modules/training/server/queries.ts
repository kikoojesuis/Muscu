import "server-only";

import { requireUser } from "@/lib/auth";

import { isUuid } from "../lib/summary";

export type WorkoutSummary = {
  id: string;
  performed_on: string;
  name: string | null;
  duration_min: number | null;
  exerciseCount: number;
  setCount: number;
};

export async function getRecentWorkouts(limit = 10): Promise<WorkoutSummary[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("workouts")
    .select("id, performed_on, name, duration_min, workout_sets(exercise_id)")
    .order("performed_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Lecture des séances impossible : ${error.message}`);

  return data.map(({ workout_sets, ...workout }) => ({
    ...workout,
    exerciseCount: new Set(workout_sets.map((set) => set.exercise_id)).size,
    setCount: workout_sets.length,
  }));
}

export type WorkoutExercise = {
  exerciseId: string;
  name: string;
  sets: { id: string; set_index: number; reps: number; weight_kg: number }[];
};

/** Séance détaillée, exercices dans l'ordre où ils ont été ajoutés. */
export async function getWorkout(id: string) {
  if (!isUuid(id)) return null;
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("workouts")
    .select("*, workout_sets(id, set_index, reps, weight_kg, exercise_id, exercises(name))")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Lecture de la séance impossible : ${error.message}`);
  if (!data) return null;

  const { workout_sets, ...workout } = data;
  const exercises = new Map<string, WorkoutExercise>();
  for (const set of [...workout_sets].sort((a, b) => a.set_index - b.set_index)) {
    const entry = exercises.get(set.exercise_id) ?? {
      exerciseId: set.exercise_id,
      name: set.exercises?.name ?? "Exercice",
      sets: [],
    };
    entry.sets.push({ id: set.id, set_index: set.set_index, reps: set.reps, weight_kg: set.weight_kg });
    exercises.set(set.exercise_id, entry);
  }
  return { ...workout, exercises: [...exercises.values()] };
}

export type RecentExercise = { name: string; sets: number; reps: number; weight_kg: number };

/**
 * Derniers exercices pratiqués, avec ce qui a été fait la dernière fois
 * (reps et charge de la première série, nombre de séries identiques) pour pré-remplir.
 */
export async function getRecentExercises(limit = 8): Promise<RecentExercise[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("workout_sets")
    .select("exercise_id, workout_id, set_index, reps, weight_kg, exercises(name)")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw new Error(`Lecture des derniers exercices impossible : ${error.message}`);

  const latest = new Map<string, { workoutId: string; name: string; rows: typeof data }>();
  for (const row of data) {
    const entry = latest.get(row.exercise_id);
    if (!entry) {
      if (latest.size === limit) continue;
      latest.set(row.exercise_id, {
        workoutId: row.workout_id,
        name: row.exercises?.name ?? "Exercice",
        rows: [row],
      });
    } else if (entry.workoutId === row.workout_id) {
      entry.rows.push(row);
    }
  }

  return [...latest.values()].map(({ name, rows }) => {
    // Séries de travail = celles identiques à la première (on ignore une série finale différente).
    const first = rows.reduce((a, b) => (a.set_index <= b.set_index ? a : b));
    const sets = rows.filter((row) => row.reps === first.reps && row.weight_kg === first.weight_kg).length;
    return { name, sets, reps: first.reps, weight_kg: first.weight_kg };
  });
}

/** Tous les exercices connus, pour l'autocomplétion. */
export async function getExerciseNames(): Promise<string[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("exercises")
    .select("name")
    .eq("archived", false)
    .order("name");
  if (error) throw new Error(`Lecture des exercices impossible : ${error.message}`);
  return data.map((exercise) => exercise.name);
}

/** Dernière séance, pour le tableau de bord. */
export async function getLatestWorkout(): Promise<WorkoutSummary | null> {
  const [latest] = await getRecentWorkouts(1);
  return latest ?? null;
}

/** Durées des séances depuis `from`, pour la dépense. */
export async function getSessionDurations(from: string): Promise<{ day: string; durationMin: number | null }[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("workouts")
    .select("performed_on, duration_min")
    .gte("performed_on", from);
  if (error) throw new Error(`Lecture des séances impossible : ${error.message}`);
  return data.map((w) => ({ day: w.performed_on, durationMin: w.duration_min }));
}
