import Link from "next/link";

/**
 * Le proxy redirige toujours « / » (vers le tableau de bord ou la connexion).
 * Cette page n'est qu'un repli si le proxy ne s'exécute pas.
 */
export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <Link href="/connexion" className="text-sm underline underline-offset-4">
        Se connecter à MUSCU
      </Link>
    </main>
  );
}
