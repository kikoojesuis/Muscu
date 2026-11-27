/** Jours au format AAAA-MM-JJ, comptés en jours entiers UTC (pas d'effet d'heure d'été). */
const DAY_MS = 86_400_000;
const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** « 2026-11-27 » → numéro de jour depuis le 1er janvier 1970. */
export function dayNumber(day: string): number {
  const match = ISO_DAY.exec(day);
  if (!match) throw new RangeError(`Date invalide : ${day}`);
  const [y, m, d] = match.slice(1).map(Number);
  const time = Date.UTC(y, m - 1, d);
  if (new Date(time).getUTCDate() !== d) throw new RangeError(`Date invalide : ${day}`);
  return time / DAY_MS;
}

export function fromDayNumber(n: number): string {
  return new Date(Math.round(n) * DAY_MS).toISOString().slice(0, 10);
}

export function addDays(day: string, days: number): string {
  return fromDayNumber(dayNumber(day) + days);
}

/** Nombre de jours de `from` à `to` (positif si `to` est après). */
export function daysBetween(from: string, to: string): number {
  return dayNumber(to) - dayNumber(from);
}
