import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { safeNextPath } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/**
 * Arrivée depuis le lien magique reçu par e-mail.
 * - `code` : flux PKCE par défaut de @supabase/ssr. Le lien doit être ouvert
 *   dans le navigateur qui a fait la demande (il y a laissé un cookie de vérification).
 * - `token_hash` + `type` : si le modèle d'e-mail Supabase est personnalisé
 *   pour pointer ici ; fonctionne alors depuis n'importe quel navigateur.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const next = safeNextPath(searchParams.get("next"));
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const supabase = await createClient();
  let failed = true;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    failed = Boolean(error);
    if (error) console.error("[auth] exchangeCodeForSession", error.code, error.message);
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    failed = Boolean(error);
    if (error) console.error("[auth] verifyOtp", error.code, error.message);
  }

  const target = request.nextUrl.clone();
  target.search = "";
  if (failed) {
    target.pathname = "/connexion";
    target.searchParams.set("erreur", "lien");
  } else {
    const nextUrl = new URL(next, request.nextUrl.origin);
    target.pathname = nextUrl.pathname;
    target.search = nextUrl.search;
  }
  return NextResponse.redirect(target);
}
