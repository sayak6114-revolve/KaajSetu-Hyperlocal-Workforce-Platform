"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BarChart3,
  Briefcase,
  FileText,
  Home,
  KeyRound,
  Menu,
  MonitorCheck,
  Plus,
  Search,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { getNavItemsForRole, NavIconKey } from "@/lib/navigation";
import { OtpAuthModal } from "./OtpAuthModal";

const ICON_MAP: Record<NavIconKey, React.ComponentType<{ className?: string }>> = {
  home: Home,
  login: KeyRound,
  demo: Sparkles,
  briefcase: Briefcase,
  award: Award,
  fileText: FileText,
  plus: Plus,
  search: Search,
  monitorCheck: MonitorCheck,
  barChart: BarChart3,
  userPlus: UserPlus,
};

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const { session, setSession } = useAuth();
  const { t } = useLanguage();

  const navItems = getNavItemsForRole(session);

  function isItemActive(href: string, matchPrefixes?: string[]) {
    const cleanHref = href.split("#")[0];
    if (cleanHref === "/") {
      return pathname === "/";
    }
    if (href.includes("#")) {
      return false;
    }
    if (matchPrefixes && matchPrefixes.length > 0) {
      return matchPrefixes.some((p) => (p === "/" ? pathname === "/" : pathname.startsWith(p)));
    }
    return pathname.startsWith(cleanHref);
  }

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-orange-200 bg-[#FFFDF9]/95 backdrop-blur dark:border-stone-800 dark:bg-stone-900/95">
        {/* Top bar with visible Theme & Language Toggles on every page before page headings */}
        <div className="border-b border-orange-100 bg-orange-50/50 dark:border-stone-800 dark:bg-stone-950/60">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
            <span className="text-[11px] font-medium text-stone-600 dark:text-stone-400">
              {t("common.appName")} &bull; {t("common.appTagline")}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <ThemeSwitcher />
              <LanguageSwitcher />
            </div>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-600 to-amber-600 text-white shadow-sm">
              <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
                <path
                  d="M5 20C5 13.9249 9.92487 9 16 9C22.0751 9 27 13.9249 27 20"
                  stroke="#FDE68A"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path d="M4 23H28" stroke="#FFFBF5" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="10" cy="17" r="2" fill="#FFFBF5" />
                <circle cx="22" cy="17" r="2" fill="#FFFBF5" />
              </svg>
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100">
                  {t("common.appName")}
                </span>
                <span className="hidden rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-orange-800 ring-1 ring-orange-200 xl:inline-block dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-800/60">
                  {t("common.appBadge")}
                </span>
              </div>
              <p className="hidden text-[11px] text-stone-500 xl:block dark:text-stone-400">
                {t("common.appTagline")}
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {navItems.map((item) => {
              const Icon = ICON_MAP[item.icon];
              const active = isItemActive(item.href, item.matchPrefixes);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${
                    active
                      ? "bg-orange-600 text-white shadow-sm"
                      : "text-stone-700 hover:bg-orange-50 hover:text-orange-800 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-orange-300"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {t(item.labelKey)}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-orange-300 bg-orange-50 px-3.5 py-2 text-xs font-bold text-orange-900 hover:bg-orange-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 dark:border-orange-800/60 dark:bg-orange-950/50 dark:text-orange-200 dark:hover:bg-orange-900/60"
            >
              <KeyRound className="h-3.5 w-3.5 text-orange-700 dark:text-orange-400" aria-hidden="true" />
              {session ? session.displayName.split(" ")[0] : t("nav.otpLogin")}
            </button>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-orange-200 p-2 text-stone-700 lg:hidden dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
              aria-label={t("nav.toggleNavigation")}
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <nav
            className="border-t border-orange-200 bg-[#FFFDF9] px-4 py-3 lg:hidden dark:border-stone-800 dark:bg-stone-900"
            aria-label="Mobile navigation"
          >
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => {
                const Icon = ICON_MAP[item.icon];
                const active = isItemActive(item.href, item.matchPrefixes);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-orange-600 text-white"
                        : "bg-orange-50/70 text-stone-700 hover:bg-orange-100 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {t(item.labelKey)}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {authOpen && (
        <OtpAuthModal
          currentSession={session}
          onClose={() => setAuthOpen(false)}
          onAuthenticated={(s) => setSession(s)}
        />
      )}
    </>
  );
}
