"use client";

import { FormMessage, SubmitButton, useFormSubmit } from "@/components/form";

import { createWorkout } from "../server/actions";
import { WorkoutFields } from "./workout-fields";

export function NewWorkoutForm({ today }: { today: string }) {
  const { state, pending, errors, formProps } = useFormSubmit(createWorkout);
  return (
    <form {...formProps} className="flex flex-col gap-4">
      <WorkoutFields today={today} errors={errors} />
      <p className="text-xs text-muted-foreground">
        La durée peut être ajoutée à la fin de la séance.
      </p>
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Commencer la séance</SubmitButton>
    </form>
  );
}
