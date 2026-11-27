import { DeleteButton } from "@/components/form";
import { EmptyState } from "@/components/section";
import { formatDay, formatNumber } from "@/lib/dates";

import { MEASUREMENT_FIELDS } from "../lib/measurements";
import { deleteMeasurement, deleteWeight } from "../server/actions";
import type { BodyMeasurement, WeightEntry } from "../types";

export function WeightHistory({ entries }: { entries: WeightEntry[] }) {
  if (entries.length === 0) return <EmptyState>Aucune pesée pour l’instant.</EmptyState>;

  return (
    <ul className="divide-y">
      {entries.map((entry, index) => {
        const previous = entries[index + 1];
        const delta = previous ? entry.weight_kg - previous.weight_kg : null;
        return (
          <li key={entry.id} className="flex items-center gap-2 py-1.5">
            <span className="w-24 shrink-0 text-sm text-muted-foreground">{formatDay(entry.measured_on)}</span>
            <span className="flex-1 text-sm font-medium tabular-nums">
              {formatNumber(entry.weight_kg)} kg
              {entry.body_fat_pct !== null && (
                <span className="ml-2 font-normal text-muted-foreground">
                  {formatNumber(entry.body_fat_pct)} % MG
                </span>
              )}
            </span>
            {delta !== null && delta !== 0 && (
              <span className="text-xs text-muted-foreground tabular-nums">
                {delta > 0 ? "+" : ""}
                {formatNumber(delta)}
              </span>
            )}
            <DeleteButton
              action={deleteWeight.bind(null, entry.id)}
              label={`la pesée du ${formatDay(entry.measured_on)}`}
            />
          </li>
        );
      })}
    </ul>
  );
}

export function MeasurementsHistory({ entries }: { entries: BodyMeasurement[] }) {
  if (entries.length === 0) return <EmptyState>Aucune mensuration pour l’instant.</EmptyState>;

  return (
    <ul className="divide-y">
      {entries.map((entry) => (
        <li key={entry.id} className="flex items-center gap-2 py-1.5">
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted-foreground">{formatDay(entry.measured_on)}</p>
            <p className="text-sm tabular-nums">
              {MEASUREMENT_FIELDS.filter((field) => entry[field.name] !== null)
                .map((field) => `${field.label} ${formatNumber(entry[field.name])}`)
                .join(" · ")}
            </p>
          </div>
          <DeleteButton
            action={deleteMeasurement.bind(null, entry.id)}
            label={`les mensurations du ${formatDay(entry.measured_on)}`}
          />
        </li>
      ))}
    </ul>
  );
}
