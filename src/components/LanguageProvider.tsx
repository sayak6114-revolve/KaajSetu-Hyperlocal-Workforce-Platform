"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import {
  isSupportedLanguage,
  LANGUAGE_COOKIE_NAME,
  translate,
} from "@/lib/i18n";
import {
  readStoredLanguage,
  resolveInitialLanguage,
  writeStoredLanguage,
} from "@/lib/language-storage";
import { LanguageCode } from "@/lib/types";

interface LanguageContextValue {
  lang: LanguageCode;
  setLang: (next: LanguageCode) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => undefined,
  t: (key, vars) => translate("en", key, vars),
});

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: LanguageCode;
  children: React.ReactNode;
}) {
  const { session } = useAuth();
  const router = useRouter();
  const [lang, setLangState] = useState<LanguageCode>(
    isSupportedLanguage(initialLang) ? initialLang : "en"
  );

  // Sync <html lang> whenever language changes
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  // Restore from localStorage or worker profile on mount / session change
  useEffect(() => {
    const storage = typeof window !== "undefined" ? window.localStorage : null;
    const stored = readStoredLanguage(storage);
    if (stored) {
      setLangState(stored);
      document.cookie = `${LANGUAGE_COOKIE_NAME}=${stored}; path=/; max-age=31536000; samesite=lax`;
      return;
    }
    if (session?.role === "worker") {
      fetch("/api/auth/otp")
        .then((r) => r.json())
        .then((d) => {
          const resolved = resolveInitialLanguage({
            storage,
            profileLanguage: d?.preferredLanguage,
            cookieLanguage: initialLang,
          });
          setLangState(resolved);
          writeStoredLanguage(resolved, storage);
          document.cookie = `${LANGUAGE_COOKIE_NAME}=${resolved}; path=/; max-age=31536000; samesite=lax`;
        })
        .catch(() => undefined);
    }
  }, [session?.role, session?.entityId, initialLang]);

  const setLang = useCallback(
    (next: LanguageCode) => {
      if (!isSupportedLanguage(next)) return;
      setLangState(next);
      if (typeof window !== "undefined") {
        writeStoredLanguage(next, window.localStorage);
        document.cookie = `${LANGUAGE_COOKIE_NAME}=${next}; path=/; max-age=31536000; samesite=lax`;
        document.documentElement.lang = next;
      }
      if (session?.role === "worker" && session.entityId) {
        fetch("/api/workers", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: session.entityId,
            action: "set_language",
            preferredLanguage: next,
          }),
        }).catch(() => undefined);
      }
      router.refresh();
    },
    [session?.role, session?.entityId, router]
  );

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
