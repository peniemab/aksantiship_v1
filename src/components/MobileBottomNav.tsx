"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { isNavActive } from "@/lib/navigation";
import {
  Bookmark,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  UserRound,
  type LucideIcon,
} from "lucide-react";

const BOTTOM_NAV: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: "/tableau-de-bord", label: "Accueil", Icon: LayoutDashboard },
  { href: "/opportunites", label: "Bourses", Icon: GraduationCap },
  { href: "/messages", label: "Messages", Icon: MessageSquare },
  { href: "/favoris", label: "Favoris", Icon: Bookmark },
  { href: "/profil", label: "Profil", Icon: UserRound },
];

function shouldHideBottomNav(pathname: string): boolean {
  if (pathname === "/") return true;
  if (pathname.startsWith("/auth")) return true;
  if (pathname.startsWith("/conditions") || pathname.startsWith("/politique")) return true;
  // Page détail bourse : CTA sticky déjà en bas
  if (/^\/opportunites\/[^/]+$/.test(pathname)) return true;
  return false;
}

/** Pages en shell plein écran : pas de spacer body (évite double scroll). */
function usesViewportShell(pathname: string): boolean {
  return pathname === "/tableau-de-bord" || pathname.startsWith("/abonnement");
}

/** Navigation bas d'écran — mobile uniquement, utilisateurs connectés. */
export function MobileBottomNav() {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  if (isLoading || !user || shouldHideBottomNav(pathname)) return null;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface-elevated/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      aria-label="Navigation principale"
    >
      <ul className="mx-auto flex h-16 max-w-lg items-stretch justify-around px-1">
        {BOTTOM_NAV.map(({ href, label, Icon }) => {
          const active = isNavActive(pathname, href);
          return (
            <li key={href} className="flex min-w-0 flex-1">
              <Link
                href={href}
                className={[
                  "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold transition",
                  active ? "text-aksanti-red" : "text-muted hover:text-foreground",
                ].join(" ")}
                aria-current={active ? "page" : undefined}
              >
                <span
                  className={[
                    "flex size-9 items-center justify-center rounded-full transition",
                    active ? "bg-aksanti-red/10" : "",
                  ].join(" ")}
                >
                  <Icon
                    className="size-5"
                    strokeWidth={active ? 2.4 : 2}
                    aria-hidden
                  />
                </span>
                <span className="truncate">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Espace bas pour ne pas masquer le contenu derrière la bottom nav. */
export function MobileBottomNavSpacer() {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  if (isLoading || !user || shouldHideBottomNav(pathname) || usesViewportShell(pathname)) {
    return null;
  }

  return (
    <div
      className="h-[calc(4rem+env(safe-area-inset-bottom))] shrink-0 lg:hidden"
      aria-hidden
    />
  );
}
