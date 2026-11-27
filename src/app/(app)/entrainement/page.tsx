import type { Metadata } from "next";
import { Suspense } from "react";

import { PageTitle, SectionSkeleton } from "@/components/section";
import { TrainingPanel } from "@/modules/training";

export const metadata: Metadata = { title: "Entraînement · MUSCU" };

export default function Page() {
  return (
    <>
      <PageTitle>Entraînement</PageTitle>
      {/* Données de l'utilisateur : lues à la requête, sous Suspense. */}
      <Suspense fallback={<SectionSkeleton lines={4} />}>
        <TrainingPanel />
      </Suspense>
    </>
  );
}
