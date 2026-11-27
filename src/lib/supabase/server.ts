import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { env } from "@/lib/env";
import type { Database } from "./database.types";

/**
 * Client Supabase pour les Server Components, Server Actions et Route Handlers.
 * Il agit au nom de l'utilisateur connecté (cookies de session) : la RLS
 * s'applique donc toujours. Créez-en un nouveau à chaque requête.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    env.supabaseUrl,
    env.supabasePublishableKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Appelé depuis un Server Component : écriture impossible.
            // Sans conséquence, car src/proxy.ts rafraîchit la session.
          }
        },
      },
    },
  );
}
