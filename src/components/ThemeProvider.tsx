"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  isSupportedTheme,
  readStoredTheme,
  ResolvedTheme,
  resolveTheme,
  ThemePreference,
  writeStoredTheme,
} from "@/lib/theme-storage";

interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (next: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "system",
  resolvedTheme: "light",
  setTheme: () => undefined,
});

function applyResolvedTheme(resolved: ResolvedTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>("system");
  const [prefersDark, setPrefersDark] = useState(false);

  // Restore saved preference and subscribe to OS color scheme changes
  useEffect(() => {
    if (typeof window === "undefined") return;

    const stored = readStoredTheme(window.localStorage);
    if (stored) {
      setThemeState(stored);
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    setPrefersDark(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersDark(event.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const resolvedTheme = resolveTheme(theme, prefersDark);

  useEffect(() => {
    applyResolvedTheme(resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = useCallback(
    (next: ThemePreference) => {
      if (!isSupportedTheme(next)) return;
      setThemeState(next);
      if (typeof window !== "undefined") {
        writeStoredTheme(next, window.localStorage);
        const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        setPrefersDark(systemDark);
        applyResolvedTheme(resolveTheme(next, systemDark));
      }
    },
    []
  );

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
