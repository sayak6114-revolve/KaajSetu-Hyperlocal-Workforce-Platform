import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./auth";
import { isSupportedLanguage, LANGUAGE_COOKIE_NAME } from "./i18n";
import { getRedirectPathForUnauthorized } from "./navigation";
import { AuthSession, LanguageCode, UserRole } from "./types";

export async function getServerSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function getServerLanguage(): Promise<LanguageCode> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(LANGUAGE_COOKIE_NAME)?.value;
  return isSupportedLanguage(raw) ? raw : "en";
}

export async function guardServerRoute(
  allowedRoles: UserRole[],
  pathname: string
): Promise<AuthSession> {
  const session = await getServerSession();
  if (!session || !allowedRoles.includes(session.role)) {
    const target = getRedirectPathForUnauthorized(session?.role, pathname) ?? "/login";
    redirect(target);
  }
  return session;
}
