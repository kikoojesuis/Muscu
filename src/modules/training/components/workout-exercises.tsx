import { formatMargin, formatValue } from "@/components/estimate";
import { DeleteButton } from "@/components/form";
import { EmptyState } from "@/components/section";
import { bestOneRepMax } from "@/modules/calculations";

import { summarizeSets } from "../lib/summary";
import { removeExercise } from "../server/actions";
import type { WorkoutExercise } from "../server/queries";

export function WorkoutExercises({
  workoutId,
  exercises,
}: {
  workoutId: string;
  exercises: WorkoutExercise[];
}) {
  if (exercises.length === 0) {
    return <EmptyState>Ajoute ton premier exercice ci-dessus.</EmptyState>;
  }
  return (
    <ol className="divide-y">
      {exercises.map((exercise) => (
        <li key={exercise.exerciseId} className="flex items-center gap-2 py-1.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{exercise.name}</p>
            <p className="text-xs text-muted-foreground tabular-nums">{summarizeSets(exercise.sets)}</p>
            <OneRepMaxLine sets={exercise.sets} />
          </div>
          <DeleteButton
            action={removeExercise.bind(null, workoutId, exercise.exerciseId)}
            label={`${exercise.name} de cette séance`}
          />
        </li>
      ))}
    </ol>
  );
}

/** Meilleur 1RM estimé de l'exercice (Epley), avec sa marge. */
function OneRepMaxLine({ sets }: { sets: WorkoutExercise["sets"] }) {
  const best = bestOneRepMax(sets.map((set) => ({ reps: set.reps, weightKg: set.weight_kg })));
  if (!best) return null;
  const margin = formatMargin(best, { digits: 1 });
  return (
    <p className="text-xs text-muted-foreground tabular-nums">
      1RM estimé {margin ? "≈ " : ""}
      <span className="font-medium text-foreground">{formatValue(best.value, { digits: 1 })} kg</span>
      {margin ? ` (${margin} kg)` : ""}
    </p>
  );
}
