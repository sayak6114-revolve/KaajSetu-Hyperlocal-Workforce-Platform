"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getRedirectPathForUnauthorized } from "@/lib/navigation";
import { AuthSession } from "@/lib/types";

interface AuthContextValue {
  session: AuthSession | null;
  loading: boolean;
  setSession: (next: AuthSession | null) => void;
  refreshSession: () => Promise<AuthSession | null>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  loading: true,
  setSession: () => undefined,
  refreshSession: async () => null,
});

export function AuthProvider({
  initialSession,
  children,
}: {
  initialSession: AuthSession | null;
  children: React.ReactNode;
}) {
  const [session, setSessionState] = useState<AuthSession | null>(initialSession);
  const [loading, setLoading] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const setSession = useCallback(
    (next: AuthSession | null) => {
      setSessionState(next);
      const redirectTo = getRedirectPathForUnauthorized(next?.role ?? null, pathname);
      if (redirectTo) {
        router.replace(redirectTo);
      } else {
        router.refresh();
      }
    },
    [pathname, router]
  );

  const refreshSession = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp");
      const data = await res.json();
      const next: AuthSession | null = data.session || null;
      setSessionState(next);
      return next;
    } catch {
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const redirectTo = getRedirectPathForUnauthorized(session?.role ?? null, pathname);
    if (redirectTo) {
      router.replace(redirectTo);
    }
  }, [session, pathname, router]);

  return (
    <AuthContext.Provider value={{ session, loading, setSession, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
