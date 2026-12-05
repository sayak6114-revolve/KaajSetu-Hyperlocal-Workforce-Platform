import type { AuthSession, UserRole } from "./types";

export type NavRole = "guest" | UserRole;

export type NavIconKey =
  | "home"
  | "login"
  | "demo"
  | "briefcase"
  | "award"
  | "fileText"
  | "plus"
  | "search"
  | "monitorCheck"
  | "barChart"
  | "userPlus";

export interface NavItemConfig {
  id: string;
  href: string;
  labelKey: string;
  fallbackLabel: string;
  icon: NavIconKey;
  matchPrefixes?: string[];
}

export const ROLE_HOME_PATH: Record<NavRole, string> = {
  guest: "/",
  worker: "/worker",
  msme: "/msme",
  dic_kiosk: "/dic",
};

/**
 * Single source of truth for role-based navigation menus.
 * Note: Passport href for logged-in workers is resolved dynamically in getNavItemsForRole().
 */
export const ROLE_NAVIGATION: Record<NavRole, NavItemConfig[]> = {
  guest: [
    { id: "home", href: "/", labelKey: "nav.home", fallbackLabel: "Home", icon: "home", matchPrefixes: ["/"] },
    {
      id: "login",
      href: "/login",
      labelKey: "nav.loginGetStarted",
      fallbackLabel: "Login / Get started",
      icon: "login",
      matchPrefixes: ["/login", "/onboard"],
    },
    {
      id: "demo",
      href: "/demo",
      labelKey: "nav.demo",
      fallbackLabel: "Demo",
      icon: "demo",
      matchPrefixes: ["/demo", "/passport"],
    },
  ],
  worker: [
    {
      id: "worker-jobs",
      href: "/worker",
      labelKey: "nav.jobs",
      fallbackLabel: "Jobs",
      icon: "briefcase",
      matchPrefixes: ["/worker"],
    },
    {
      id: "worker-passport",
      href: "/passport/KS-WB-2026-0101",
      labelKey: "nav.myPassport",
      fallbackLabel: "My Passport",
      icon: "award",
      matchPrefixes: ["/passport"],
    },
    {
      id: "worker-agreements",
      href: "/worker#agreements",
      labelKey: "nav.agreements",
      fallbackLabel: "Agreements",
      icon: "fileText",
    },
  ],
  msme: [
    {
      id: "msme-post",
      href: "/msme#post",
      labelKey: "nav.post",
      fallbackLabel: "Post",
      icon: "plus",
    },
    {
      id: "msme-matches",
      href: "/msme",
      labelKey: "nav.matches",
      fallbackLabel: "Matches",
      icon: "search",
      matchPrefixes: ["/msme"],
    },
    {
      id: "msme-agreements",
      href: "/msme#agreements",
      labelKey: "nav.agreements",
      fallbackLabel: "Agreements",
      icon: "fileText",
    },
  ],
  dic_kiosk: [
    {
      id: "dic-kiosk",
      href: "/kiosk",
      labelKey: "nav.dicKiosk",
      fallbackLabel: "DIC Kiosk",
      icon: "monitorCheck",
      matchPrefixes: ["/kiosk"],
    },
    {
      id: "dic-analytics",
      href: "/dic",
      labelKey: "nav.dicAnalytics",
      fallbackLabel: "DIC Analytics",
      icon: "barChart",
      matchPrefixes: ["/dic"],
    },
    {
      id: "dic-onboard",
      href: "/onboard",
      labelKey: "nav.onboard",
      fallbackLabel: "Onboard",
      icon: "userPlus",
      matchPrefixes: ["/onboard"],
    },
  ],
};

/**
 * Protected route prefixes and which roles may access them.
 */
export const PROTECTED_ROUTE_ROLES: Array<{ prefix: string; roles: UserRole[] }> = [
  { prefix: "/worker", roles: ["worker"] },
  { prefix: "/msme", roles: ["msme"] },
  { prefix: "/kiosk", roles: ["dic_kiosk"] },
  { prefix: "/dic", roles: ["dic_kiosk"] },
];

export function getRoleHomePath(role?: UserRole | null): string {
  if (!role) return ROLE_HOME_PATH.guest;
  return ROLE_HOME_PATH[role] ?? "/";
}

export function isRouteAllowedForRole(role: UserRole | null | undefined, pathname: string): boolean {
  const matchedRule = PROTECTED_ROUTE_ROLES.find(
    (rule) => pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`)
  );
  if (!matchedRule) return true;
  if (!role) return false;
  return matchedRule.roles.includes(role);
}

export function getRedirectPathForUnauthorized(
  role: UserRole | null | undefined,
  pathname: string
): string | null {
  if (isRouteAllowedForRole(role, pathname)) return null;
  if (!role) {
    return `/login?next=${encodeURIComponent(pathname)}`;
  }
  return getRoleHomePath(role);
}

export function getNavItemsForRole(session: AuthSession | null): NavItemConfig[] {
  const role: NavRole = session?.role ?? "guest";
  const baseItems = ROLE_NAVIGATION[role] ?? ROLE_NAVIGATION.guest;
  if (role === "worker" && session?.entityId) {
    return baseItems.map((item) =>
      item.id === "worker-passport"
        ? { ...item, href: `/passport/${session.entityId}` }
        : item
    );
  }
  return baseItems;
}
