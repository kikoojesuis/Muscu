import type { ModuleManifest } from "../types";

export const profileModule = {
  id: "profile",
  label: "Profil",
  href: "/profil",
  tables: ["profiles"],
} as const satisfies ModuleManifest;

export type { Profile, ProfileUpdate } from "./types";
