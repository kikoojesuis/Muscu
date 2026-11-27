import "server-only";

import { connection } from "next/server";

import { todayISO } from "./dates";

/**
 * « Aujourd'hui » pour un Server Component. Avec cacheComponents, lire
 * l'heure avant toute donnée de requête est interdit (le résultat serait
 * figé dans le rendu statique) : connection() rend la lecture dynamique.
 */
export async function requestToday(): Promise<string> {
  await connection();
  return todayISO();
}

export async function requestParisHour(): Promise<number> {
  await connection();
  return Number(
    new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hourCycle: "h23", timeZone: "Europe/Paris" }).format(
      new Date(),
    ),
  );
}
