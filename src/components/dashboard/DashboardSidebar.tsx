"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { DASHBOARD_NAV } from "@/lib/dashboard-navigation";
import { getEducationLevelLabel } from "@/lib/education-levels";
import { computeProfileCompletion, profileInitials } from "@/lib/profile-completion";
import { BrandLogo } from "@/components/BrandLogo";
import {
  Bell,
  Bookmark,
  CalendarDays,
  FileText,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";

const NAV_ICONS: Record<(typeof DASHBOARD_NAV)[number]["icon"], LucideIcon> = {
  dashboard: LayoutDashboard,
  scholarships: GraduationCap,
  applications: FileText,
  assistant: Sparkles,
  documents: FileText,
  calendar: CalendarDays,
  favorites: Bookmark,
  messages: MessageSquare,
  notifications: Bell,
  profile: UserRound,
  settings: Settings,
};

function isDashboardActive(pathname: string, href: string): boolean {
  const base = href.split("#")[0]!;
  if (base === "/tableau-de-bord") return pathname === "/tableau-de-bord";
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function DashboardSidebar() {
  const pathname = usePathname();
  const { user, profile } = useAuth();
  const completion = computeProfileCompletion(profile);
  const subtitle = profile
    ? getEducationLevelLabel(profile.niveauEtudes)
    : "Complétez votre profil";

  return (
    <aside className="hidden h-full w-72 shrink-0 flex-col overflow-hidden border-r border-border bg-surface-elevated lg:flex">
      <div className="shrink-0 border-b border-border px-5 py-4">
        <BrandLogo
          href="/tableau-de-bord"
          imageClassName="h-8 w-auto max-w-[10.5rem]"
          priority
        />
      </div>

      <div className="shrink-0 border-b border-border px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-aksanti-red to-ship-orange text-sm font-extrabold text-white">
            {profile
              ? profileInitials(profile.nom, profile.prenom)
              : user?.prenom?.charAt(0).toUpperCase() ?? "?"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold text-foreground">
              {profile
                ? `${profile.prenom} ${profile.nom}`
                : user
                  ? `${user.prenom} ${user.nom}`
                  : "Candidat"}
            </p>
            <p className="truncate text-xs text-muted">{subtitle}</p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface">
              <div
                className="h-full rounded-full bg-gradient-to-r from-aksanti-red to-ship-orange transition-all"
                style={{ width: `${completion}%` }}
              />
            </div>
            <p className="mt-1 text-[10px] font-semibold text-muted">
              Profil {completion}% complété
            </p>
          </div>
        </div>
      </div>

      <nav className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain p-3">
        {DASHBOARD_NAV.map((item) => {
          const active = isDashboardActive(pathname, item.href);
          const Icon = NAV_ICONS[item.icon];
          return (
            <Link
              key={item.label}
              href={item.href}
              className={[
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-aksanti-red/10 font-semibold text-aksanti-red"
                  : "text-foreground/70 hover:bg-surface hover:text-foreground",
              ].join(" ")}
            >
              <Icon className="size-5 shrink-0" strokeWidth={active ? 2.25 : 2} aria-hidden />
              <span className="flex-1">{item.label}</span>
              {item.soon && (
                <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold uppercase text-muted">
                  Bientôt
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-border p-4">
        <Link
          href="/abonnement"
          className="flex w-full items-center justify-center rounded-full bg-aksanti-red px-4 py-2.5 text-sm font-bold text-white transition hover:bg-aksanti-red-dark"
        >
          Passer Premium
        </Link>
      </div>
    </aside>
  );
}
