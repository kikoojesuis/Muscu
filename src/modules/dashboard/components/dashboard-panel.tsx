import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { formatDay, formatNumber } from "@/lib/dates";
import { requestToday } from "@/lib/today";
import { getDayTotals } from "@/modules/nutrition";
import { getMyProfile } from "@/modules/profile";
import { getLatestWorkout } from "@/modules/training";

import { getEnergySummary } from "../server/summary";
import { Methodology, PeriodBalance, TodayEnergy, WeightOutlook } from "./energy-sections";

/**
 * Résumé du jour, construit à partir de l'API publique des autres modules ;
 * les calculs viennent du module de calcul.
 */
export async function DashboardPanel() {
  const today = await requestToday();
  const profile = await getMyProfile();
  const [totals, workout, summary] = await Promise.all([
    getDayTotals(today),
    getLatestWorkout(),
    getEnergySummary(today, profile),
  ]);

  const profileIncomplete = !profile?.height_cm || !profile.birth_date || !profile.sex || !profile.goal;

  return (
    <div className="flex flex-col gap-4">
      {profileIncomplete && (
        <Tile href="/profil" title="Complète ton profil" highlight>
          Taille, date de naissance, sexe et objectif servent au calcul de ta dépense.
        </Tile>
      )}
      <TodayEnergy summary={summary} intake={totals.calories} />
      <Tile href="/calories" title="Repas du jour">
        {totals.calories} kcal · P {formatNumber(totals.protein_g, 0)} g · G {formatNumber(totals.carbs_g, 0)} g · L{" "}
        {formatNumber(totals.fat_g, 0)} g
      </Tile>
      <PeriodBalance summary={summary} />
      <WeightOutlook summary={summary} />
      <Tile href={workout ? `/entrainement/${workout.id}` : "/entrainement"} title="Dernière séance">
        {workout
          ? `${workout.name || "Séance"} · ${formatDay(workout.performed_on)} · ${workout.setCount} série${workout.setCount > 1 ? "s" : ""}`
          : "Aucune séance. Touche pour en commencer une."}
      </Tile>
      <Methodology />
    </div>
  );
}

function Tile({
  href,
  title,
  highlight,
  children,
}: {
  href: string;
  title: string;
  highlight?: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={
        "flex items-center gap-3 rounded-xl p-4 ring-1 transition-colors hover:bg-muted/50 " +
        (highlight ? "bg-amber-50 ring-amber-300 dark:bg-amber-950/30 dark:ring-amber-800" : "ring-foreground/10")
      }
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{children}</p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}
