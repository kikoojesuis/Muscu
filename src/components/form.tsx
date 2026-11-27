"use client";

import { Trash2 } from "lucide-react";
import {
  startTransition,
  useActionState,
  useRef,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { idleState, type ActionState } from "@/lib/forms";
import { cn } from "@/lib/utils";

/**
 * Briques de formulaire pensées pour le téléphone : cibles de 44 px,
 * texte à 16 px (évite le zoom automatique d'iOS), clavier numérique.
 */

type FormAction = (prev: ActionState, formData: FormData) => Promise<ActionState>;

/**
 * Soumet un formulaire à une Server Action via useActionState.
 * Contrairement à <form action>, React ne vide pas le formulaire quand la
 * validation échoue : la saisie est conservée et seules les erreurs s'affichent.
 */
export function useFormSubmit(
  action: FormAction,
  { resetOnSuccess = false, onSuccess }: { resetOnSuccess?: boolean; onSuccess?: () => void } = {},
) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, dispatch, pending] = useActionState<ActionState, FormData>(async (prev, formData) => {
    const result = await action(prev, formData);
    if (result.ok) {
      if (resetOnSuccess) formRef.current?.reset();
      onSuccess?.();
    }
    return result;
  }, idleState);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => dispatch(formData));
  };

  return { state, pending, errors: state.errors ?? {}, formProps: { ref: formRef, onSubmit } };
}

type FieldProps = ComponentProps<"input"> & {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  /** Ouvre le pavé numérique ; la virgule décimale est acceptée côté serveur. */
  numeric?: "decimal" | "integer";
};

export function Field({ label, name, error, hint, numeric, className, ...props }: FieldProps) {
  const id = props.id ?? `f-${name}`;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        className="h-11 text-base md:text-base"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...(numeric
          ? {
              type: "text",
              inputMode: numeric === "integer" ? "numeric" : "decimal",
              autoComplete: "off",
            }
          : {})}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

type SelectFieldProps = ComponentProps<"select"> & {
  label: string;
  name: string;
  error?: string;
  options: readonly { value: string; label: string }[];
  placeholder?: string;
};

/** Liste native : sur mobile, elle ouvre le sélecteur du système. */
export function SelectField({
  label,
  name,
  error,
  options,
  placeholder,
  className,
  ...props
}: SelectFieldProps) {
  const id = props.id ?? `f-${name}`;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        className="h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30"
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function SubmitButton({ children, pending }: { children: ReactNode; pending?: boolean }) {
  const status = useFormStatus();
  const busy = pending ?? status.pending;
  return (
    <Button type="submit" disabled={busy} className="h-11 w-full text-base sm:w-auto sm:px-6">
      {busy ? "Enregistrement…" : children}
    </Button>
  );
}

/** Retour d'une Server Action, annoncé aux lecteurs d'écran. */
export function FormMessage({ state }: { state: ActionState }) {
  return (
    <p
      aria-live="polite"
      className={cn(
        "min-h-5 text-sm",
        state.ok === false ? "text-destructive" : "text-emerald-700 dark:text-emerald-400",
      )}
    >
      {state.message}
    </p>
  );
}

/** Suggestions cliquables (derniers repas, derniers exercices). */
export function Suggestions<T>({
  title,
  items,
  getKey,
  getLabel,
  onPick,
}: {
  title: string;
  items: readonly T[];
  getKey: (item: T) => string;
  getLabel: (item: T) => string;
  onPick: (item: T) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium text-muted-foreground">{title}</p>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {items.map((item) => (
          <button
            key={getKey(item)}
            type="button"
            onClick={() => onPick(item)}
            className="h-9 shrink-0 rounded-full border border-border bg-muted/50 px-3 text-sm whitespace-nowrap transition-colors hover:bg-muted active:bg-muted"
          >
            {getLabel(item)}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Suppression d'une ligne, avec confirmation. `action` est une Server Action liée à l'id. */
export function DeleteButton({ action, label }: { action: () => Promise<void>; label: string }) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(`Supprimer ${label} ?`)) event.preventDefault();
      }}
    >
      <DeleteSubmit label={label} />
    </form>
  );
}

function DeleteSubmit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="ghost"
      size="icon"
      disabled={pending}
      aria-label={`Supprimer ${label}`}
      className="size-11 text-muted-foreground hover:text-destructive"
    >
      <Trash2 />
    </Button>
  );
}
