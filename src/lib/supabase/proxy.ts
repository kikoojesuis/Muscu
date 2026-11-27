import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { env } from "@/lib/env";
import type { Database } from "./database.types";

/** Pages accessibles sans être connecté. Tout le reste est protégé. */
const PUBLIC_PREFIXES = ["/connexion", "/auth/"];

const HOME = "/tableau-de-bord";

/**
 * Rafraîchit le jeton de session Supabase à chaque requête, puis :
 * - redirige les visiteurs non connectés vers /connexion (en gardant la page visée) ;
 * - renvoie les utilisateurs connectés de /connexion vers le tableau de bord.
 * Les pages et Server Actions revérifient la session (src/lib/auth.ts) :
 * le proxy n'est qu'un premier filtre.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    env.supabaseUrl,
    env.supabasePublishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Ne rien insérer entre createServerClient et cet appel :
  // c'est lui qui valide et rafraîchit la session.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  const { pathname, searchParams } = request.nextUrl;

  // Si l'URL de redirection n'est pas autorisée côté Supabase, le lien
  // magique renvoie vers l'URL du site (« / ») avec ?code=… : on le
  // transmet au callback au lieu de le perdre.
  if (pathname === "/" && (searchParams.has("code") || searchParams.has("token_hash"))) {
    const callback = request.nextUrl.clone();
    callback.pathname = "/auth/callback";
    return redirectWithCookies(callback, response);
  }

  const isPublic = PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (!signedIn && !isPublic) {
    const login = request.nextUrl.clone();
    login.pathname = "/connexion";
    login.search = "";
    if (pathname !== "/") login.searchParams.set("next", pathname + request.nextUrl.search);
    return redirectWithCookies(login, response);
  }

  if (signedIn && (pathname === "/" || pathname === "/connexion")) {
    const home = request.nextUrl.clone();
    home.pathname = HOME;
    home.search = "";
    return redirectWithCookies(home, response);
  }

  return response;
}

/** Une redirection doit emporter les cookies de session rafraîchis. */
function redirectWithCookies(url: URL, from: NextResponse) {
  const redirect = NextResponse.redirect(url);
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}
