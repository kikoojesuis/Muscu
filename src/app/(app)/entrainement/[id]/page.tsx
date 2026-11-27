import type { Metadata } from "next";
import { Suspense } from "react";

import { SectionSkeleton } from "@/components/section";
import { WorkoutPanel } from "@/modules/training";

export const metadata: Metadata = { title: "Séance · MUSCU" };

export default function Page({ params }: PageProps<"/entrainement/[id]">) {
  // params est lu à l'intérieur du Suspense : la coquille s'affiche tout de suite.
  const workoutId = params.then(({ id }) => id);
  return (
    <Suspense fallback={<SectionSkeleton lines={4} />}>
      <WorkoutPanel workoutId={workoutId} />
    </Suspense>
  );
}
