/**
 * Variables d'environnement publiques.
 *
 * Les valeurs ne sont JAMAIS écrites dans le code : elles viennent de
 * `.env.local` (en local) ou des variables du fournisseur d'hébergement.
 * Next.js n'injecte une variable NEXT_PUBLIC_* que si elle est lue
 * littéralement (process.env.NEXT_PUBLIC_X), d'où l'accès explicite ci-dessous.
 */

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Variable d'environnement manquante : ${name}. ` +
        `Copiez .env.example vers .env.local et renseignez-la.`,
    );
  }
  return value;
}

export const env = {
  supabaseUrl: required(
    "NEXT_PUBLIC_SUPABASE_URL",
    process.env.NEXT_PUBLIC_SUPABASE_URL,
  ),
  supabasePublishableKey: required(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  ),
} as const;
