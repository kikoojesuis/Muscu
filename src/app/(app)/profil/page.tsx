import type { Metadata } from "next";
import { Suspense } from "react";

import { PageTitle, SectionSkeleton } from "@/components/section";
import { ProfilePanel } from "@/modules/profile";

export const metadata: Metadata = { title: "Profil · MUSCU" };

export default function Page() {
  return (
    <>
      <PageTitle>Profil</PageTitle>
      {/* Données de l'utilisateur : lues à la requête, sous Suspense. */}
      <Suspense fallback={<SectionSkeleton lines={5} />}>
        <ProfilePanel />
      </Suspense>
    </>
  );
}
