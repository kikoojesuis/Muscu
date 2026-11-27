import type { ModuleManifest } from "../types";

/**
 * Le tableau de bord ne possède aucune table : il agrège les autres
 * modules (déficit, perte de gras estimée, tendance du poids, projection,
 * progression de la force) en passant uniquement par leur index.ts.
 */
export const dashboardModule = {
  id: "dashboard",
  label: "Tableau de bord",
  href: "/tableau-de-bord",
  tables: [],
} as const satisfies ModuleManifest;

export { DashboardPanel } from "./components/dashboard-panel";
