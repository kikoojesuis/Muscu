import { Section } from "@/components/section";
import { formatNumber } from "@/lib/dates";
import { requestToday } from "@/lib/today";

import { getRecentMeasurements, getRecentWeights } from "../server/queries";
import { MeasurementsForm } from "./measurements-form";
import { MeasurementsHistory, WeightHistory } from "./weight-history";
import { WeightForm } from "./weight-form";

export async function WeightPanel() {
  const [today, weights, measurements] = await Promise.all([
    requestToday(),
    getRecentWeights(),
    getRecentMeasurements(),
  ]);
  const last = weights[0];

  return (
    <div className="flex flex-col gap-4">
      <Section title="Pesée" description="Idéalement le matin, à jeun. Une pesée par jour.">
        <WeightForm today={today} lastWeight={last ? formatNumber(last.weight_kg) : null} />
      </Section>
      <Section title="Dernières pesées">
        <WeightHistory entries={weights} />
      </Section>
      <Section title="Mensurations" description="En centimètres. Remplis seulement ce que tu mesures.">
        <MeasurementsForm today={today} />
      </Section>
      <Section title="Dernières mensurations">
        <MeasurementsHistory entries={measurements} />
      </Section>
    </div>
  );
}
