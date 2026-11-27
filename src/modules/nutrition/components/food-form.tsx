"use client";

import { useState, type ChangeEvent } from "react";

import { Field, FormMessage, SelectField, SubmitButton, Suggestions, useFormSubmit } from "@/components/form";

import { MEAL_OPTIONS, type Meal } from "../lib/meals";
import { addFoodEntry } from "../server/actions";
import type { RecentFood } from "../server/queries";

type Values = { name: string; calories: string; protein_g: string; carbs_g: string; fat_g: string };
const EMPTY: Values = { name: "", calories: "", protein_g: "", carbs_g: "", fat_g: "" };

const str = (value: number | null) => (value === null ? "" : String(value).replace(".", ","));

export function FoodForm({
  today,
  defaultMeal,
  recent,
}: {
  today: string;
  defaultMeal: Meal;
  recent: RecentFood[];
}) {
  const [values, setValues] = useState<Values>(EMPTY);
  const [meal, setMeal] = useState<string>(defaultMeal);
  const [day, setDay] = useState(today);

  // Après ajout : on vide le nom et les macros, on garde la date et le repas pour enchaîner.
  const { state, pending, errors, formProps } = useFormSubmit(addFoodEntry, {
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
        title="Derniers repas — touche pour remplir"
        items={recent}
        getKey={(food) => food.name}
        getLabel={(food) => `${food.name} · ${food.calories} kcal`}
        onPick={(food) =>
          setValues({
            name: food.name,
            calories: String(food.calories),
            protein_g: str(food.protein_g),
            carbs_g: str(food.carbs_g),
            fat_g: str(food.fat_g),
          })
        }
      />

      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Date"
          name="eaten_on"
          type="date"
          value={day}
          onChange={(event) => setDay(event.target.value)}
          error={errors.eaten_on}
        />
        <SelectField
          label="Repas"
          name="meal"
          options={MEAL_OPTIONS}
          value={meal}
          onChange={(event) => setMeal(event.target.value)}
          error={errors.meal}
        />
      </div>

      <Field label="Nom" placeholder="Poulet riz brocolis" maxLength={120} required {...bind("name")} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="Calories (kcal)" numeric="integer" placeholder="650" required {...bind("calories")} />
        <Field label="Protéines (g)" numeric="decimal" placeholder="45" {...bind("protein_g")} />
        <Field label="Glucides (g)" numeric="decimal" placeholder="70" {...bind("carbs_g")} />
        <Field label="Lipides (g)" numeric="decimal" placeholder="15" {...bind("fat_g")} />
      </div>

      <FormMessage state={state} />
      <SubmitButton pending={pending}>Ajouter le repas</SubmitButton>
    </form>
  );
}
