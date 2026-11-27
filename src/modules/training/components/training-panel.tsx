import { notFound } from "next/navigation";

import { DeleteButton } from "@/components/form";
import { Section } from "@/components/section";
import { formatDay } from "@/lib/dates";
import { requestToday } from "@/lib/today";

import { deleteWorkout } from "../server/actions";
import { getExerciseNames, getRecentExercises, getRecentWorkouts, getWorkout } from "../server/queries";
import { AddExerciseForm } from "./add-exercise-form";
import { NewWorkoutForm } from "./new-workout-form";
import { WorkoutExercises } from "./workout-exercises";
import { WorkoutInfoForm } from "./workout-info-form";
import { WorkoutList } from "./workout-list";

/** Page /entrainement : nouvelle séance + historique. */
export async function TrainingPanel() {
  const [today, workouts] = await Promise.all([requestToday(), getRecentWorkouts()]);
  return (
    <div className="flex flex-col gap-4">
      <Section title="Nouvelle séance">
        <NewWorkoutForm today={today} />
      </Section>
      <Section title="Dernières séances">
        <WorkoutList workouts={workouts} />
      </Section>
    </div>
  );
}

/** Page /entrainement/[id] : exercices de la séance. */
export async function WorkoutPanel({ workoutId }: { workoutId: Promise<string> }) {
  const id = await workoutId;
  const [today, workout, recent, known] = await Promise.all([
    requestToday(),
    getWorkout(id),
    getRecentExercises(),
    getExerciseNames(),
  ]);
  // Séance inexistante ou appartenant à quelqu'un d'autre : la RLS ne la renvoie pas.
  if (!workout) notFound();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{workout.name || "Séance"}</h1>
          <p className="text-sm text-muted-foreground">
            {formatDay(workout.performed_on)}
            {workout.duration_min ? ` · ${workout.duration_min} min` : ""}
          </p>
        </div>
        <DeleteButton action={deleteWorkout.bind(null, workout.id)} label="cette séance et ses séries" />
      </div>

      <Section title="Ajouter un exercice">
        <AddExerciseForm workoutId={workout.id} recent={recent} knownExercises={known} />
      </Section>
      <Section title="Exercices de la séance">
        <WorkoutExercises workoutId={workout.id} exercises={workout.exercises} />
      </Section>
      <Section title="Infos de la séance" description="Ajoute la durée à la fin.">
        <WorkoutInfoForm workout={workout} today={today} />
      </Section>
    </div>
  );
}
