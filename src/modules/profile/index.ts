import type { ModuleManifest } from "../types";

export const profileModule = {
  id: "profile",
  label: "Profil",
  href: "/profil",
  tables: ["profiles"],
} as const satisfies ModuleManifest;

export type { Profile, ProfileUpdate } from "./types";
export type { Goal, Sex } from "./lib/options";
export { GOAL_OPTIONS, SEX_OPTIONS } from "./lib/options";
export { getMyProfile } from "./server/queries";
export { ProfilePanel } from "./components/profile-panel";
