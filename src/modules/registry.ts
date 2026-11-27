import { dashboardModule } from "@/modules/dashboard";
import { nutritionModule } from "@/modules/nutrition";
import { profileModule } from "@/modules/profile";
import { trainingModule } from "@/modules/training";
import { weightModule } from "@/modules/weight";

import type { ModuleManifest } from "./types";

/** Modules actifs, dans l'ordre de la navigation. Retirer une ligne désactive le module. */
export const modules: readonly ModuleManifest[] = [
  dashboardModule,
  nutritionModule,
  weightModule,
  trainingModule,
  profileModule,
];
