/**
 * Une estimation : valeur centrale et intervalle plausible [low, high].
 * Les opérations propagent l'intervalle (arithmétique d'intervalles).
 */
export type Estimate = { value: number; low: number; high: number };

/** Valeur connue sans incertitude (ex. calories saisies). */
export function exact(value: number): Estimate {
  return { value, low: value, high: value };
}

/** Valeur ± un pourcentage d'elle-même (margin = 0.1 pour ±10 %). */
export function withRelativeMargin(value: number, margin: number): Estimate {
  const delta = Math.abs(value) * margin;
  return { value, low: value - delta, high: value + delta };
}

/** Valeur ± une marge absolue. */
export function withAbsoluteMargin(value: number, delta: number): Estimate {
  return { value, low: value - Math.abs(delta), high: value + Math.abs(delta) };
}

export function add(...items: Estimate[]): Estimate {
  return items.reduce<Estimate>(
    (sum, item) => ({ value: sum.value + item.value, low: sum.low + item.low, high: sum.high + item.high }),
    exact(0),
  );
}

/** a − b : la borne basse soustrait la borne haute de b, et inversement. */
export function subtract(a: Estimate, b: Estimate): Estimate {
  return { value: a.value - b.value, low: a.low - b.high, high: a.high - b.low };
}

/** Multiplie par une constante (un facteur négatif inverse les bornes). */
export function scale(e: Estimate, factor: number): Estimate {
  const a = e.low * factor;
  const b = e.high * factor;
  return { value: e.value * factor, low: Math.min(a, b), high: Math.max(a, b) };
}

/** Demi-largeur de l'intervalle (le « ± » quand il est symétrique). */
export function halfWidth(e: Estimate): number {
  return (e.high - e.low) / 2;
}
