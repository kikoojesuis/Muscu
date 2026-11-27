/** Garde-fou des entrées : une formule ne calcule jamais sur une valeur absurde. */
export function assertInRange(value: number, label: string, min: number, max = Number.POSITIVE_INFINITY): void {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new RangeError(`${label} invalide : ${value}`);
  }
}
