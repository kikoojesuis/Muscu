import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/section";
import { formatDay } from "@/lib/dates";

import type { WorkoutSummary } from "../server/queries";

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;

export function WorkoutList({ workouts }: { workouts: WorkoutSummary[] }) {
  if (workouts.length === 0) return <EmptyState>Aucune séance pour l’instant.</EmptyState>;

  return (
    <ul className="-mx-2 divide-y">
      {workouts.map((workout) => (
        <li key={workout.id}>
          <Link
            href={`/entrainement/${workout.id}`}
            className="flex min-h-14 items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted/50"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {workout.name || "Séance"}{" "}
                <span className="font-normal text-muted-foreground">· {formatDay(workout.performed_on)}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {plural(workout.exerciseCount, "exercice")} · {plural(workout.setCount, "série")}
                {workout.duration_min ? ` · ${workout.duration_min} min` : ""}
              </p>
            </div>
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
