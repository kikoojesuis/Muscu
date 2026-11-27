import type { Tables } from "@/lib/supabase/database.types";

export type Exercise = Tables<"exercises">;
export type Workout = Tables<"workouts">;
export type WorkoutSet = Tables<"workout_sets">;
