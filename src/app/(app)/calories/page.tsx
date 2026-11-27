import type { Metadata } from "next";
import { Suspense } from "react";

import { PageTitle, SectionSkeleton } from "@/components/section";
import { NutritionPanel } from "@/modules/nutrition";

export const metadata: Metadata = { title: "Calories · MUSCU" };

export default function Page() {
  return (
    <>
      <PageTitle>Calories</PageTitle>
      {/* Données de l'utilisateur : lues à la requête, sous Suspense. */}
      <Suspense fallback={<SectionSkeleton lines={5} />}>
        <NutritionPanel />
      </Suspense>
    </>
  );
}
