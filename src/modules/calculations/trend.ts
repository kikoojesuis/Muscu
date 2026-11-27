import type { WeightPoint } from "./daily.ts";
import { dayNumber } from "./days.ts";

export type TrendPoint = WeightPoint & { trendKg: number; samples: number };

/**
 * Moyenne glissante sur `windowDays` jours calendaires, jour courant inclus.
 * La fenêtre est en jours et non en nombre de pesées, car les pesées sont irrégulières.
 */
export function movingAverage(points: readonly WeightPoint[], windowDays = 7): TrendPoint[] {
  if (!Number.isInteger(windowDays) || windowDays < 1) throw new RangeError(`Fenêtre invalide : ${windowDays}`);
  const sorted = points.map((point) => ({ point, n: dayNumber(point.day) })).sort((a, b) => a.n - b.n);
  return sorted.map(({ point, n: end }) => {
    const inWindow = sorted.filter(({ n }) => n <= end && n > end - windowDays);
    const trendKg = inWindow.reduce((sum, { point: other }) => sum + other.weightKg, 0) / inWindow.length;
    return { ...point, trendKg, samples: inWindow.length };
  });
}
