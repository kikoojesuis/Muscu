import Link from "next/link";

/** Page introuvable : URL inconnue, ou donnée qui n'existe pas / n'est pas la tienne. */
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-4xl font-semibold">404</p>
      <p className="text-sm text-muted-foreground">Cette page n’existe pas ou n’est plus disponible.</p>
      <Link href="/tableau-de-bord" className="text-sm underline underline-offset-4">
        Retour au tableau de bord
      </Link>
    </main>
  );
}
