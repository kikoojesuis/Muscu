import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Même forme que l'Estimate du module de calcul : valeur centrale et intervalle. */
type Range = { value: number; low: number; high: number };

export type Precision = {
  /** Décimales affichées. */
  digits?: number;
  /** Arrondi au multiple (10 pour des kcal estimées à ±10 %). */
  step?: number;
  /** Affiche le signe + des valeurs positives (variation). */
  signed?: boolean;
};

export function formatValue(value: number, { digits = 0, step, signed }: Precision = {}): string {
  const rounded = (step ? Math.round(value / step) * step : value) || 0; // évite « -0 »
  return new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: digits,
    signDisplay: signed ? "exceptZero" : "auto",
  }).format(rounded);
}

/** « ± 180 » si l'intervalle est symétrique, sinon « entre 2 120 et 2 750 » ; null si exact. */
export function formatMargin(range: Range, precision: Precision = {}): string | null {
  const unsigned = { ...precision, signed: false };
  const up = formatValue(range.high - range.value, unsigned);
  const down = formatValue(range.value - range.low, unsigned);
  if (up === "0" && down === "0") return null;
  if (up === down) return `± ${up}`;
  return `entre ${formatValue(range.low, precision)} et ${formatValue(range.high, precision)}`;
}

/** Chiffre clé : libellé, valeur, unité et marge d'erreur s'il s'agit d'une estimation. */
export function Stat({
  label,
  value,
  unit,
  precision,
  note,
  tone,
}: {
  label: string;
  value: Range | number;
  unit: string;
  precision?: Precision;
  note?: ReactNode;
  tone?: "good" | "bad";
}) {
  const range = typeof value === "number" ? { value, low: value, high: value } : value;
  const margin = formatMargin(range, precision);
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={cn(
          "text-xl font-semibold tabular-nums",
          tone === "good" && "text-emerald-700 dark:text-emerald-400",
          tone === "bad" && "text-amber-700 dark:text-amber-400",
        )}
      >
        {margin ? "≈ " : ""}
        {formatValue(range.value, precision)} <span className="text-sm font-normal text-muted-foreground">{unit}</span>
      </p>
      {margin && (
        <p className="text-xs text-muted-foreground tabular-nums">
          {margin} {unit}
        </p>
      )}
      {note && <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}
