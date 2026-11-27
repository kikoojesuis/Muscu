"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { safeNextPath } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type LoginState =
  | { status: "idle" }
  | { status: "sent"; email: string }
  | { status: "error"; message: string; email?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Envoie le lien magique. Le compte est créé à la première connexion. */
export async function sendMagicLink(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) {
    return { status: "error", message: "Adresse e-mail invalide.", email };
  }

  const next = safeNextPath(String(formData.get("next") ?? ""));
  const callback = new URL("/auth/callback", await requestOrigin());
  callback.searchParams.set("next", next);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: callback.toString(), shouldCreateUser: true },
  });

  if (error) {
    console.error("[auth] signInWithOtp", error.code, error.message);
    const message =
      error.code === "over_email_send_rate_limit" || error.status === 429
        ? "Trop de demandes. Attends une minute avant de redemander un lien."
        : error.code === "email_address_invalid"
          ? "Cette adresse e-mail est refusée."
          : "Envoi impossible pour le moment. Réessaie.";
    return { status: "error", message, email };
  }

  return { status: "sent", email };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/connexion");
}

/** Origine de la page qui a soumis le formulaire (http://localhost:3000 en dev). */
async function requestOrigin(): Promise<string> {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
