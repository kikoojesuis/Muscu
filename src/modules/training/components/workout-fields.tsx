"use client";

import { Field } from "@/components/form";

/** Champs communs à la création et à la modification d'une séance. */
export function WorkoutFields({
  today,
  errors,
  defaults,
}: {
  today: string;
  errors: Record<string, string>;
  defaults?: { performed_on: string; name: string | null; duration_min: number | null };
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <Field
        label="Date"
        name="performed_on"
        type="date"
        max={today}
        defaultValue={defaults?.performed_on ?? today}
        required
        error={errors.performed_on}
        className="col-span-2 sm:col-span-1"
      />
      <Field
        label="Nom"
        name="name"
        placeholder="Push, Jambes…"
        maxLength={80}
        defaultValue={defaults?.name ?? ""}
        error={errors.name}
      />
      <Field
        label="Durée (min)"
        name="duration_min"
        numeric="integer"
        placeholder="60"
        defaultValue={defaults?.duration_min ?? ""}
        error={errors.duration_min}
      />
    </div>
  );
}
