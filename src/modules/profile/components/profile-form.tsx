"use client";

import { Field, FormMessage, SelectField, SubmitButton, useFormSubmit } from "@/components/form";

import { ACTIVITY_OPTIONS, GOAL_OPTIONS, SEX_OPTIONS } from "../lib/options";
import { updateProfile } from "../server/actions";
import type { Profile } from "../types";

// Affichage à la française dans les champs : 74.5 → « 74,5 ».
const decimal = (value: number | null | undefined) => (value == null ? "" : String(value).replace(".", ","));

export function ProfileForm({ profile, today }: { profile: Profile | null; today: string }) {
  const { state, pending, errors, formProps } = useFormSubmit(updateProfile);

  return (
    <form {...formProps} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field
        label="Taille (cm)"
        name="height_cm"
        numeric="decimal"
        placeholder="178"
        defaultValue={decimal(profile?.height_cm)}
        error={errors.height_cm}
      />
      <Field
        label="Date de naissance"
        name="birth_date"
        type="date"
        max={today}
        defaultValue={profile?.birth_date ?? ""}
        error={errors.birth_date}
      />
      <SelectField
        label="Sexe"
        name="sex"
        options={SEX_OPTIONS}
        placeholder="Non renseigné"
        defaultValue={profile?.sex ?? ""}
        error={errors.sex}
      />
      <SelectField
        label="Objectif"
        name="goal"
        options={GOAL_OPTIONS}
        placeholder="Non renseigné"
        defaultValue={profile?.goal ?? ""}
        error={errors.goal}
      />
      <SelectField
        label="Activité au quotidien, hors musculation"
        name="activity_level"
        options={ACTIVITY_OPTIONS}
        defaultValue={profile?.activity_level ?? "moderate"}
        error={errors.activity_level}
        className="sm:col-span-2"
      />
      <Field
        label="Poids cible (kg)"
        name="target_weight_kg"
        numeric="decimal"
        placeholder="75"
        hint="Facultatif"
        defaultValue={decimal(profile?.target_weight_kg)}
        error={errors.target_weight_kg}
      />
      <div className="flex flex-col gap-2 sm:col-span-2">
        <FormMessage state={state} />
        <SubmitButton pending={pending}>Enregistrer le profil</SubmitButton>
      </div>
    </form>
  );
}
