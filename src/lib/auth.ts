import "server-only";

import { redirect } from "next/navigation";
import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";

/**
 * Couche d'accès aux données : vérifie la session et renvoie un client
 * Supabase qui agit au nom de l'utilisateur (la RLS filtre donc ses données).
 * À appeler dans chaque page protégée ET dans chaque Server Action :
 * le proxy redirige déjà les visiteurs, mais une action peut être appelée
 * directement, sans passer par la page.
 */
export async function requireUser() {
  // Rendu à la requête uniquement : la vérification du jeton lit l'heure
  // (Date.now), ce que cacheComponents interdit pendant le pré-rendu.
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims?.sub) {
    redirect("/connexion");
  }

  return {
    supabase,
    userId: claims.sub,
    email: typeof claims.email === "string" ? claims.email : null,
  };
}

/** Chemin interne sûr après connexion : refuse les URL externes (//, \\, http…). */
export function safeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/tableau-de-bord";
  }
  return value;
}
