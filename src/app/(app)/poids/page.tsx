import type { Metadata } from "next";
import { Suspense } from "react";

import { PageTitle, SectionSkeleton } from "@/components/section";
import { WeightPanel } from "@/modules/weight";

export const metadata: Metadata = { title: "Poids · MUSCU" };

export default function Page() {
  return (
    <>
      <PageTitle>Poids et mensurations</PageTitle>
      {/* Données de l'utilisateur : lues à la requête, sous Suspense. */}
      <Suspense fallback={<SectionSkeleton lines={4} />}>
        <WeightPanel />
      </Suspense>
    </>
  );
}
