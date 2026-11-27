"use client";

import { Field, FormMessage, SubmitButton, useFormSubmit } from "@/components/form";

import { MEASUREMENT_FIELDS } from "../lib/measurements";
import { saveMeasurements } from "../server/actions";

export function MeasurementsForm({ today }: { today: string }) {
  const { state, pending, errors, formProps } = useFormSubmit(saveMeasurements, {
    resetOnSuccess: true,
  });

  return (
    <form {...formProps} className="flex flex-col gap-4">
      <Field
        label="Date"
        name="measured_on"
        type="date"
        max={today}
        defaultValue={today}
        required
        error={errors.measured_on}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {MEASUREMENT_FIELDS.map((field) => (
          <Field
            key={field.name}
            label={`${field.label} (cm)`}
            name={field.name}
            numeric="decimal"
            error={errors[field.name]}
          />
        ))}
      </div>
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Enregistrer les mensurations</SubmitButton>
    </form>
  );
}
