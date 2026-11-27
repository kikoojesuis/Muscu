"use client";

import { MailCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";

import { Field, SubmitButton } from "@/components/form";
import { Button } from "@/components/ui/button";

import { sendMagicLink, type LoginState } from "./actions";

const ERRORS: Record<string, string> = {
  lien: "Ce lien est expiré, déjà utilisé, ou a été ouvert dans un autre navigateur. Demandes-en un nouveau.",
};

export function LoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "";
  const linkError = ERRORS[searchParams.get("erreur") ?? ""];

  const [state, action, pending] = useActionState<LoginState, FormData>(sendMagicLink, {
    status: "idle",
  });

  if (state.status === "sent") {
    return (
      <div className="flex flex-col items-center gap-3 text-center" aria-live="polite">
        <MailCheck className="size-10 text-emerald-600" aria-hidden />
        <p className="text-base font-medium">Lien envoyé à {state.email}</p>
        <p className="text-sm text-muted-foreground">
          Ouvre l’e-mail <strong>sur cet appareil, dans ce navigateur</strong>, puis touche le lien
          pour te connecter. Pense à vérifier les spams.
        </p>
        <form action={action}>
          <input type="hidden" name="email" value={state.email} />
          <input type="hidden" name="next" value={next} />
          <Button type="submit" variant="link" disabled={pending}>
            {pending ? "Envoi…" : "Renvoyer le lien"}
          </Button>
        </form>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <Field
        label="Adresse e-mail"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="toi@exemple.fr"
        required
        defaultValue={state.status === "error" ? state.email : undefined}
      />
      <p aria-live="polite" className="min-h-5 text-sm text-destructive">
        {state.status === "error" ? state.message : linkError}
      </p>
      <SubmitButton pending={pending}>Recevoir mon lien de connexion</SubmitButton>
    </form>
  );
}
