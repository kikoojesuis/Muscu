import { formatNumber } from "@/lib/dates";

export type SetLike = { reps: number; weight_kg: number };

/**
 * Résumé lisible des séries d'un exercice : « 4 × 10 × 60 kg » si toutes
 * identiques, sinon la liste « 10×60 · 8×70 kg ».
 */
export function summarizeSets(sets: readonly SetLike[]): string {
  if (sets.length === 0) return "";
  const [first] = sets;
  const uniform = sets.every((set) => set.reps === first.reps && set.weight_kg === first.weight_kg);
  if (uniform) {
    return `${sets.length} × ${first.reps} × ${formatNumber(first.weight_kg)} kg`;
  }
  return `${sets.map((set) => `${set.reps}×${formatNumber(set.weight_kg)}`).join(" · ")} kg`;
}

/** Volume total (répétitions × charge), utile pour suivre la progression. */
export function volume(sets: readonly SetLike[]): number {
  return sets.reduce((total, set) => total + set.reps * set.weight_kg, 0);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: string) => UUID.test(value);
