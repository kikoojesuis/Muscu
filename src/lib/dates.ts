/** Fuseau de référence pour « aujourd'hui » (l'application est en français). */
const TIME_ZONE = "Europe/Paris";

/** Date du jour au format AAAA-MM-JJ, dans le fuseau de l'utilisateur. */
export function todayISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** « 2026-11-27 » → « ven. 27 nov. » */
export function formatDay(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** Nombre au format français, sans zéros inutiles : 72.5 → « 72,5 ». */
export function formatNumber(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined) return "–";
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: digits }).format(value);
}
