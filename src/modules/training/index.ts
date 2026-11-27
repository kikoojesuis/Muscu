import type { ModuleManifest } from "../types";

export const trainingModule = {
  id: "training",
  label: "Entraînement",
  href: "/entrainement",
  tables: ["exercises", "workouts", "workout_sets"],
} as const satisfies ModuleManifest;

export type { Exercise, Workout, WorkoutSet } from "./types";
