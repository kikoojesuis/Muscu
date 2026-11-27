import { LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { modules } from "@/modules/registry";

import { signOut } from "../connexion/actions";
import { Nav } from "./nav";

/**
 * Coquille des pages protégées. Elle est statique (préchargée, affichée
 * immédiatement) ; seul le bloc utilisateur lit la session, sous Suspense.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  const navItems = modules.map(({ id, label, href }) => ({ id, label, href }));

  return (
    <>
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-3 px-4">
          <span className="text-base font-semibold tracking-tight">MUSCU</span>
          <div className="hidden md:block">
            <Nav items={navItems} />
          </div>
          <Suspense fallback={<span className="size-11" />}>
            <UserMenu />
          </Suspense>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-4 pb-28 md:pb-12">{children}</main>

      <div className="md:hidden">
        <Nav items={navItems} />
      </div>
    </>
  );
}

async function UserMenu() {
  const { email } = await requireUser();
  return (
    <form action={signOut} className="flex min-w-0 items-center gap-1">
      <span className="hidden truncate text-xs text-muted-foreground sm:inline">{email}</span>
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        className="size-11"
        aria-label="Se déconnecter"
        title="Se déconnecter"
      >
        <LogOut />
      </Button>
    </form>
  );
}
