export type Regression = {
  slope: number;
  intercept: number;
  n: number;
  meanX: number;
  /** Somme des carrés des écarts de x à leur moyenne. */
  sxx: number;
  /** Écart-type des résidus (NaN si n < 3). */
  residualSE: number;
};

/** Moindres carrés ordinaires : y = intercept + slope × x. Null si x ne varie pas. */
export function linearRegression(xs: readonly number[], ys: readonly number[]): Regression | null {
  const n = xs.length;
  if (n !== ys.length) throw new RangeError("x et y n'ont pas la même longueur");
  if (n < 2) return null;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    sxx += (xs[i] - meanX) ** 2;
    sxy += (xs[i] - meanX) * (ys[i] - meanY);
  }
  if (sxx === 0) return null;
  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  const sse = xs.reduce((sum, x, i) => sum + (ys[i] - (intercept + slope * x)) ** 2, 0);
  return { slope, intercept, n, meanX, sxx, residualSE: n > 2 ? Math.sqrt(sse / (n - 2)) : Number.NaN };
}

// Quantiles à 97,5 % de la loi de Student, ddl 1 à 30 (intervalle bilatéral à 95 %).
const T_975 = [
  12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131, 2.12,
  2.11, 2.101, 2.093, 2.086, 2.08, 2.074, 2.069, 2.064, 2.06, 2.056, 2.052, 2.048, 2.045, 2.042,
];

/** t(0,975 ; ddl). Au-delà de 30 ddl : approximation 1,96 + 2,5/ddl (erreur < 0,005). */
export function tQuantile975(df: number): number {
  if (!Number.isInteger(df) || df < 1) throw new RangeError(`Degrés de liberté invalides : ${df}`);
  return df <= 30 ? T_975[df - 1] : 1.96 + 2.5 / df;
}
