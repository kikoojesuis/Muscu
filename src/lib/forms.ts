/**
 * Lecture et validation des formulaires côté serveur (Server Actions).
 * Les messages sont en français et liés au nom du champ, pour être
 * affichés sous l'input correspondant.
 */

export type ActionState = {
  ok: boolean | null;
  message: string;
  errors?: Record<string, string>;
};

export const idleState: ActionState = { ok: null, message: "" };

type Common = { label: string; required?: boolean };

export class FormReader {
  readonly errors: Record<string, string> = {};

  constructor(private readonly formData: FormData) {}

  private raw(name: string): string {
    const value = this.formData.get(name);
    return typeof value === "string" ? value.trim() : "";
  }

  /** Champ vide : null, et une erreur s'il est obligatoire. */
  private missing(name: string, { label, required }: Common): null {
    if (required) this.errors[name] = `${label} : champ obligatoire.`;
    return null;
  }

  text(name: string, opts: Common & { max: number }): string | null {
    const value = this.raw(name);
    if (!value) return this.missing(name, opts);
    if (value.length > opts.max) {
      this.errors[name] = `${opts.label} : ${opts.max} caractères maximum.`;
      return null;
    }
    return value;
  }

  /** Accepte la virgule décimale des claviers français (« 72,5 »). */
  number(
    name: string,
    opts: Common & { min: number; max: number; integer?: boolean },
  ): number | null {
    const value = this.raw(name).replace(",", ".");
    if (!value) return this.missing(name, opts);
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || (opts.integer && !Number.isInteger(parsed))) {
      this.errors[name] = `${opts.label} : ${opts.integer ? "nombre entier" : "nombre"} attendu.`;
      return null;
    }
    if (parsed < opts.min || parsed > opts.max) {
      this.errors[name] = `${opts.label} : entre ${opts.min} et ${opts.max}.`;
      return null;
    }
    return parsed;
  }

  date(name: string, opts: Common): string | null {
    const value = this.raw(name);
    if (!value) return this.missing(name, opts);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
      this.errors[name] = `${opts.label} : date invalide.`;
      return null;
    }
    return value;
  }

  choice<T extends string>(name: string, options: readonly T[], opts: Common): T | null {
    const value = this.raw(name);
    if (!value) return this.missing(name, opts);
    if (!(options as readonly string[]).includes(value)) {
      this.errors[name] = `${opts.label} : valeur inconnue.`;
      return null;
    }
    return value as T;
  }

  get valid(): boolean {
    return Object.keys(this.errors).length === 0;
  }

  failure(message = "Corrige les champs en rouge."): ActionState {
    return { ok: false, message, errors: this.errors };
  }
}

/** Message lisible pour une erreur Postgres/PostgREST renvoyée par Supabase. */
export function dbFailure(error: { code?: string; message: string }): ActionState {
  console.error("[supabase]", error.code, error.message);
  if (error.code === "23505") {
    return { ok: false, message: "Une saisie existe déjà pour cette date." };
  }
  if (error.code === "23514") {
    return { ok: false, message: "Une valeur est hors des limites autorisées." };
  }
  return { ok: false, message: "Enregistrement impossible. Réessaie." };
}
