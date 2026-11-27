import { Section } from "@/components/section";
import { requestParisHour, requestToday } from "@/lib/today";

import { mealForHour } from "../lib/meals";
import { getFoodEntries, getRecentFoods } from "../server/queries";
import { FoodDayList } from "./food-day-list";
import { FoodForm } from "./food-form";

export async function NutritionPanel() {
  const [today, hour] = await Promise.all([requestToday(), requestParisHour()]);
  const [entries, recent] = await Promise.all([getFoodEntries(today), getRecentFoods()]);

  return (
    <div className="flex flex-col gap-4">
      <Section title="Ajouter un repas">
        <FoodForm today={today} defaultMeal={mealForHour(hour)} recent={recent} />
      </Section>
      <Section title="Aujourd’hui">
        <FoodDayList entries={entries} />
      </Section>
    </div>
  );
}
