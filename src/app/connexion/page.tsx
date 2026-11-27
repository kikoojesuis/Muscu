import type { Metadata } from "next";
import { Suspense } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion · MUSCU" };

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">MUSCU</CardTitle>
          <CardDescription>
            Connecte-toi sans mot de passe : on t’envoie un lien par e-mail.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* useSearchParams (page visée, erreur de lien) est lu à la requête. */}
          <Suspense fallback={<div className="h-40" />}>
            <LoginForm />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}
