import type { ModuleManifest } from "../types";

export const weightModule = {
  id: "weight",
  label: "Poids",
  href: "/poids",
  tables: ["weight_entries", "body_measurements"],
} as const satisfies ModuleManifest;

export type { BodyMeasurement, WeightEntry, WeightEntryInsert } from "./types";
export { getLatestWeight, getWeightsSince } from "./server/queries";
export { WeightPanel } from "./components/weight-panel";
