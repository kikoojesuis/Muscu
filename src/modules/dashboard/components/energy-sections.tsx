import { Stat } from "@/components/estimate";
import { EmptyState, Section } from "@/components/section";
import { formatDay, formatNumber } from "@/lib/dates";
import type { PeriodDeficit, TargetEta } from "@/modules/calculations";

import type { EnergySummary } from "../server/summary";

const KCAL = { step: 10 } as const;
const KG = { digits: 1 } as const;

function joinFr(items: string[]): string {
  return items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} et ${items.at(-1)}`;
}

function longDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

/** Dépense, apport et déficit du jour. */
export function TodayEnergy({ summary, intake }: { summary: EnergySummary; intake: number }) {
  const today = summary.energy?.today;
  const deficit = summary.energy?.deficits.today;
  if (!today || !deficit) {
    return (
      <Section title="Dépense du jour">
        <EmptyState>Ajoute {joinFr(summary.missing)} pour calculer ta dépense.</EmptyState>
      </Section>
    );
  }
  const surplus = deficit.deficit.value < 0;
  return (
    <Section title="Dépense du jour" description={`Calculée avec ta dernière pesée (${formatNumber(today.weightKg)} kg).`}>
      <div className="grid grid-cols-2 gap-4">
        <Stat label="Métabolisme de base" value={today.bmr} unit="kcal" precision={KCAL} />
        <Stat
          label="Dépense totale"
          value={today.total}
          unit="kcal"
          precision={KCAL}
          note={
            today.sessions.value > 0
              ? `dont séance ≈ ${Math.round(today.sessions.value / 10) * 10} kcal`
              : today.untimedSessions > 0
                ? "Séance sans durée : non comptée."
                : "Aucune séance aujourd’hui."
          }
        />
        <Stat label="Apport saisi" value={intake} unit="kcal" />
        <Stat
          label={surplus ? "Surplus du jour" : "Déficit du jour"}
          value={surplus ? { value: -deficit.deficit.value, low: -deficit.deficit.high, high: -deficit.deficit.low } : deficit.deficit}
          unit="kcal"
          precision={KCAL}
          tone={surplus ? "bad" : "good"}
          note="Avec les repas saisis jusqu’ici."
        />
      </div>
    </Section>
  );
}

function PeriodStats({ title, period }: { title: string; period: PeriodDeficit }) {
  if (period.loggedDays === 0) {
    return (
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">Aucun repas saisi sur la période.</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium">
        {title}{" "}
        <span className="font-normal text-muted-foreground">
          · {period.loggedDays} jour{period.loggedDays > 1 ? "s" : ""} saisi{period.loggedDays > 1 ? "s" : ""} sur{" "}
          {period.totalDays}
        </span>
      </p>
      <Stat label="Déficit cumulé" value={period.deficit} unit="kcal" precision={KCAL} />
      <Stat
        label={period.fatLossKg.value < 0 ? "Prise de gras estimée" : "Perte de gras estimée"}
        value={
          period.fatLossKg.value < 0
            ? { value: -period.fatLossKg.value, low: -period.fatLossKg.high, high: -period.fatLossKg.low }
            : period.fatLossKg
        }
        unit="kg"
        precision={{ digits: 2 }}
      />
    </div>
  );
}

/** Déficit cumulé et perte de gras sur 7 et 30 jours. */
export function PeriodBalance({ summary }: { summary: EnergySummary }) {
  if (!summary.energy) return null;
  const { week, month } = summary.energy.deficits;
  return (
    <Section title="Bilan" description="Jours complets, aujourd’hui exclu. Un jour sans repas saisi n’est pas compté.">
      <div className="grid grid-cols-2 gap-4">
        <PeriodStats title="7 jours" period={week} />
        <PeriodStats title="30 jours" period={month} />
      </div>
    </Section>
  );
}

function TargetLine({ target }: { target: TargetEta }) {
  const kg = `${target.targetKg.toLocaleString("fr-FR")} kg`;
  if (target.status === "reached") return <>Objectif de {kg} atteint.</>;
  if (target.status === "away") return <>La tendance actuelle ne va pas vers l’objectif de {kg}.</>;
  return (
    <>
      Objectif de {kg} vers le <strong className="font-medium text-foreground">{longDay(target.day)}</strong>
      {target.latest
        ? ` (entre le ${longDay(target.earliest)} et le ${longDay(target.latest)})`
        : ` (au plus tôt le ${longDay(target.earliest)}, sans date au plus tard : la tendance n’est pas encore nette)`}
      .
    </>
  );
}

/** Tendance (moyenne 7 jours) et projection linéaire. */
export function WeightOutlook({ summary }: { summary: EnergySummary }) {
  const { trend, projection } = summary;
  if (!trend) {
    return (
      <Section title="Tendance du poids">
        <EmptyState>Aucune pesée ces 4 dernières semaines.</EmptyState>
      </Section>
    );
  }
  return (
    <Section title="Tendance du poids">
      <div className="grid grid-cols-2 gap-4">
        <Stat
          label="Moyenne sur 7 jours"
          value={trend.trendKg}
          unit="kg"
          precision={KG}
          note={`${trend.samples} pesée${trend.samples > 1 ? "s" : ""}, au ${formatDay(trend.day)}`}
        />
        {projection ? (
          <>
            <Stat
              label="Rythme"
              value={projection.slopeKgPerWeek}
              unit="kg/sem."
              precision={{ digits: 2, signed: true }}
            />
            <Stat
              label={`Projection au ${formatDay(projection.horizonDay)}`}
              value={projection.weightAtHorizon}
              unit="kg"
              precision={KG}
              note={`Droite sur ${projection.points} pesées (${projection.spanDays} jours), intervalle à 95 %.`}
            />
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Projection dès 3 pesées réparties sur au moins 7 jours (4 dernières semaines).
          </p>
        )}
      </div>
      {projection?.target && (
        <p className="mt-4 text-sm text-muted-foreground">
          <TargetLine target={projection.target} />
        </p>
      )}
    </Section>
  );
}

/** Formules et sources, pour savoir d'où viennent les chiffres. */
export function Methodology() {
  return (
    <details className="rounded-xl p-4 text-sm ring-1 ring-foreground/10">
      <summary className="cursor-pointer font-medium">Comment c’est calculé</summary>
      <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-muted-foreground">
        <li>
          Métabolisme de base : Mifflin-St Jeor, 10 × poids + 6,25 × taille − 5 × âge + 5 (homme) ou − 161 (femme),
          précis à ±10 %.
        </li>
        <li>
          Dépense totale : métabolisme × activité quotidienne (profil, de 1,2 à 1,7) + séances. Séance : MET × poids ×
          durée, avec 5 MET pour la musculation (3,5 à 6 selon l’intensité, d’où la marge) ; le repos (1 MET) n’est pas
          compté deux fois.
        </li>
        <li>Déficit : dépense − calories saisies. Perte de gras : déficit cumulé ÷ 7 700 kcal par kilo.</li>
        <li>
          Tendance : moyenne des pesées des 7 derniers jours. Projection : droite de régression sur les 4 dernières
          semaines, avec un intervalle de prédiction à 95 %.
        </li>
        <li>
          Les fourchettes reflètent la précision des formules. Elles supposent des calories saisies exactes ; un
          oubli de saisie fausse le déficit.
        </li>
      </ul>
    </details>
  );
}
