"use client";

import { useState, type ChangeEvent } from "react";

import { Field, FormMessage, SubmitButton, Suggestions, useFormSubmit } from "@/components/form";
import { formatNumber } from "@/lib/dates";

import { addExerciseSets } from "../server/actions";
import type { RecentExercise } from "../server/queries";

type Values = { exercise: string; sets: string; reps: string; weight_kg: string };
const EMPTY: Values = { exercise: "", sets: "", reps: "", weight_kg: "" };

export function AddExerciseForm({
  workoutId,
  recent,
  knownExercises,
}: {
  workoutId: string;
  recent: RecentExercise[];
  knownExercises: string[];
}) {
  const [values, setValues] = useState<Values>(EMPTY);
  const { state, pending, errors, formProps } = useFormSubmit(addExerciseSets.bind(null, workoutId), {
    onSuccess: () => setValues(EMPTY),
  });

  const bind = (name: keyof Values) => ({
    name,
    value: values[name],
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      setValues((current) => ({ ...current, [name]: event.target.value })),
    error: errors[name],
  });

  return (
    <form {...formProps} className="flex flex-col gap-4">
      <Suggestions
        title="Derniers exercices — touche pour reprendre la dernière fois"
        items={recent}
        getKey={(exercise) => exercise.name}
        getLabel={(exercise) =>
          `${exercise.name} · ${exercise.sets}×${exercise.reps} ${formatNumber(exercise.weight_kg)} kg`
        }
        onPick={(exercise) =>
          setValues({
            exercise: exercise.name,
            sets: String(exercise.sets),
            reps: String(exercise.reps),
            weight_kg: String(exercise.weight_kg).replace(".", ","),
          })
        }
      />

      <Field
        label="Exercice"
        placeholder="Développé couché"
        list="known-exercises"
        maxLength={80}
        autoComplete="off"
        required
        {...bind("exercise")}
      />
      <datalist id="known-exercises">
        {knownExercises.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <div className="grid grid-cols-3 gap-3">
        <Field label="Séries" numeric="integer" placeholder="4" required {...bind("sets")} />
        <Field label="Reps" numeric="integer" placeholder="10" required {...bind("reps")} />
        <Field label="Charge (kg)" numeric="decimal" placeholder="60" required {...bind("weight_kg")} />
      </div>

      <FormMessage state={state} />
      <SubmitButton pending={pending}>Ajouter l’exercice</SubmitButton>
    </form>
  );
}
