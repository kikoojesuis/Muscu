import type { Metadata } from "next";
import { Suspense } from "react";

import { PageTitle, SectionSkeleton } from "@/components/section";
import { DashboardPanel } from "@/modules/dashboard";

export const metadata: Metadata = { title: "Tableau de bord · MUSCU" };

export default function Page() {
  return (
    <>
      <PageTitle>Aujourd’hui</PageTitle>
      {/* Données de l'utilisateur : lues à la requête, sous Suspense. */}
      <Suspense fallback={<SectionSkeleton lines={3} />}>
        <DashboardPanel />
      </Suspense>
    </>
  );
}
