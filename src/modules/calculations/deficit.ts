import { addDays, dayNumber } from "./days.ts";
import { type Estimate, add, exact, subtract } from "./estimate.ts";
import { estimatedFatLoss } from "./fat.ts";

export type DailyIntake = { day: string; calories: number };

/** Déficit = dépense − apport. Négatif = surplus. */
export function dayDeficit(expenditure: Estimate, intakeKcal: number): Estimate {
  return subtract(expenditure, exact(intakeKcal));
}

/** Apports par jour (plusieurs lignes d'un même jour sont additionnées). */
export function intakeByDay(intakes: readonly DailyIntake[]): Map<string, number> {
  const byDay = new Map<string, number>();
  for (const { day, calories } of intakes) byDay.set(day, (byDay.get(day) ?? 0) + calories);
  return byDay;
}

export type PeriodDeficit = {
  from: string;
  to: string;
  deficit: Estimate;
  fatLossKg: Estimate;
  /** Jours avec des repas saisis : seuls ceux-là sont comptés. */
  loggedDays: number;
  totalDays: number;
};

/**
 * Déficit cumulé sur [from, to]. Un jour sans repas saisi est ignoré :
 * le compter ferait croire à un jeûne complet.
 */
export function periodDeficit(
  from: string,
  to: string,
  intakes: readonly DailyIntake[],
  expenditureOn: (day: string) => Estimate | null,
): PeriodDeficit {
  const totalDays = dayNumber(to) - dayNumber(from) + 1;
  if (totalDays < 1) throw new RangeError(`Période invalide : ${from} → ${to}`);
  const byDay = intakeByDay(intakes);

  const deficits: Estimate[] = [];
  for (let i = 0; i < totalDays; i++) {
    const day = addDays(from, i);
    const intake = byDay.get(day);
    if (intake === undefined) continue;
    const expenditure = expenditureOn(day);
    if (expenditure) deficits.push(dayDeficit(expenditure, intake));
  }
  const deficit = add(...deficits);
  return { from, to, deficit, fatLossKg: estimatedFatLoss(deficit), loggedDays: deficits.length, totalDays };
}

export type DeficitSummary = {
  /** Aujourd'hui, avec les repas saisis jusqu'ici. */
  today: { intake: number; expenditure: Estimate; deficit: Estimate } | null;
  /** 7 et 30 derniers jours complets (aujourd'hui exclu : il n'est pas fini). */
  week: PeriodDeficit;
  month: PeriodDeficit;
};

export function summarizeDeficits(
  today: string,
  intakes: readonly DailyIntake[],
  expenditureOn: (day: string) => Estimate | null,
): DeficitSummary {
  const yesterday = addDays(today, -1);
  const expenditureToday = expenditureOn(today);
  const intakeToday = intakeByDay(intakes).get(today) ?? 0;
  return {
    today: expenditureToday
      ? { intake: intakeToday, expenditure: expenditureToday, deficit: dayDeficit(expenditureToday, intakeToday) }
      : null,
    week: periodDeficit(addDays(today, -7), yesterday, intakes, expenditureOn),
    month: periodDeficit(addDays(today, -30), yesterday, intakes, expenditureOn),
  };
}
