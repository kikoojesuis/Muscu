"use client";

import { FormMessage, SubmitButton, useFormSubmit } from "@/components/form";

import { updateWorkout } from "../server/actions";
import { WorkoutFields } from "./workout-fields";

export function WorkoutInfoForm({
  workout,
  today,
}: {
  workout: { id: string; performed_on: string; name: string | null; duration_min: number | null };
  today: string;
}) {
  const { state, pending, errors, formProps } = useFormSubmit(updateWorkout.bind(null, workout.id));
  return (
    <form {...formProps} className="flex flex-col gap-4">
      <WorkoutFields today={today} errors={errors} defaults={workout} />
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Mettre à jour</SubmitButton>
    </form>
  );
}
