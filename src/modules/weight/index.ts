import type { ModuleManifest } from "../types";

export const weightModule = {
  id: "weight",
  label: "Poids",
  href: "/poids",
  tables: ["weight_entries"],
} as const satisfies ModuleManifest;

export type { WeightEntry, WeightEntryInsert } from "./types";
