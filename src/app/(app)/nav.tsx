"use client";

import { Dumbbell, LayoutDashboard, Scale, User, Utensils, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { cn } from "@/lib/utils";

export type NavItem = { id: string; label: string; href: string };

const ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  nutrition: Utensils,
  weight: Scale,
  training: Dumbbell,
  profile: User,
};

/** Barre d'onglets en bas sur téléphone, liens en haut sur ordinateur. */
export function Nav({ items }: { items: readonly NavItem[] }) {
  // Le chemin courant n'est connu qu'à la requête (routes dynamiques) : la barre
  // s'affiche tout de suite sans onglet actif, puis le surlignage arrive.
  return (
    <Suspense fallback={<NavBar items={items} pathname={null} />}>
      <ActiveNav items={items} />
    </Suspense>
  );
}

function ActiveNav({ items }: { items: readonly NavItem[] }) {
  return <NavBar items={items} pathname={usePathname()} />;
}

function NavBar({ items, pathname }: { items: readonly NavItem[]; pathname: string | null }) {
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:static md:border-0 md:bg-transparent md:pb-0"
    >
      <ul className="mx-auto flex max-w-2xl md:gap-1">
        {items.map((item) => {
          const Icon = ICONS[item.id] ?? LayoutDashboard;
          const active = pathname !== null && (pathname === item.href || pathname.startsWith(`${item.href}/`));
          return (
            <li key={item.id} className="flex-1 md:flex-none">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors md:h-9 md:flex-row md:gap-2 md:rounded-lg md:px-3 md:text-sm",
                  active ? "text-foreground md:bg-muted" : "hover:text-foreground",
                )}
              >
                <Icon className="size-5 md:size-4" aria-hidden />
                <span className="max-w-full truncate px-0.5">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
