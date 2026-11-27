import type { ModuleManifest } from "../types";

export const trainingModule = {
  id: "training",
  label: "Entraînement",
  href: "/entrainement",
  tables: ["exercises", "workouts", "workout_sets"],
} as const satisfies ModuleManifest;

export type { Exercise, Workout, WorkoutSet } from "./types";
export type { WorkoutSummary } from "./server/queries";
export { getLatestWorkout, getSessionDurations } from "./server/queries";
export { TrainingPanel, WorkoutPanel } from "./components/training-panel";
