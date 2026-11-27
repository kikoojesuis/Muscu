import { DeleteButton } from "@/components/form";
import { EmptyState } from "@/components/section";
import { formatNumber } from "@/lib/dates";

import { MEAL_LABELS, MEAL_OPTIONS, sumMacros } from "../lib/meals";
import { deleteFoodEntry } from "../server/actions";
import type { FoodEntry } from "../types";

function macroLine(p: number | null, c: number | null, f: number | null) {
  return `P ${formatNumber(p)} · G ${formatNumber(c)} · L ${formatNumber(f)}`;
}

export function FoodDayList({ entries }: { entries: FoodEntry[] }) {
  if (entries.length === 0) {
    return <EmptyState>Aucun repas saisi aujourd’hui.</EmptyState>;
  }

  const total = sumMacros(entries);

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-4 gap-2 rounded-lg bg-muted/50 p-3 text-center">
        {[
          ["kcal", total.calories, 0],
          ["Protéines", total.protein_g, 0],
          ["Glucides", total.carbs_g, 0],
          ["Lipides", total.fat_g, 0],
        ].map(([label, value, digits]) => (
          <div key={label as string}>
            <dt className="text-[11px] text-muted-foreground">{label}</dt>
            <dd className="text-base font-semibold tabular-nums">
              {formatNumber(value as number, digits as number)}
            </dd>
          </div>
        ))}
      </dl>

      {MEAL_OPTIONS.map(({ value: meal }) => {
        const items = entries.filter((entry) => entry.meal === meal);
        if (items.length === 0) return null;
        return (
          <section key={meal} aria-label={MEAL_LABELS[meal]}>
            <h3 className="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {MEAL_LABELS[meal]} · {sumMacros(items).calories} kcal
            </h3>
            <ul className="divide-y">
              {items.map((entry) => (
                <li key={entry.id} className="flex items-center gap-2 py-1.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{entry.name}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {entry.calories} kcal · {macroLine(entry.protein_g, entry.carbs_g, entry.fat_g)}
                    </p>
                  </div>
                  <DeleteButton action={deleteFoodEntry.bind(null, entry.id)} label={`« ${entry.name} »`} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
