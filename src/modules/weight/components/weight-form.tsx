"use client";

import { Field, FormMessage, SubmitButton, useFormSubmit } from "@/components/form";

import { saveWeight } from "../server/actions";

export function WeightForm({ today, lastWeight }: { today: string; lastWeight: string | null }) {
  const { state, pending, errors, formProps } = useFormSubmit(saveWeight, { resetOnSuccess: true });

  return (
    <form {...formProps} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field
          label="Date"
          name="measured_on"
          type="date"
          max={today}
          defaultValue={today}
          required
          error={errors.measured_on}
          className="col-span-2 sm:col-span-1"
        />
        <Field
          label="Poids (kg)"
          name="weight_kg"
          numeric="decimal"
          placeholder={lastWeight ?? "80,5"}
          required
          error={errors.weight_kg}
        />
        <Field
          label="Masse grasse (%)"
          name="body_fat_pct"
          numeric="decimal"
          placeholder="Facultatif"
          error={errors.body_fat_pct}
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Enregistrer la pesée</SubmitButton>
    </form>
  );
}
