"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useTheme } from "@/components/ThemeProvider";
import { SUPPORTED_THEMES, ThemePreference } from "@/lib/theme-storage";

const THEME_META: Record<
  ThemePreference,
  { labelKey: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  light: { labelKey: "common.themeLight", Icon: Sun },
  dark: { labelKey: "common.themeDark", Icon: Moon },
  system: { labelKey: "common.themeSystem", Icon: Monitor },
};

export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t("common.themeLabel")}
      className="inline-flex items-center gap-1 rounded-xl border border-orange-200 bg-orange-50/80 p-1 dark:border-stone-700 dark:bg-stone-800/80"
    >
      {SUPPORTED_THEMES.map((mode) => {
        const { labelKey, Icon } = THEME_META[mode];
        const label = t(labelKey);
        const active = theme === mode;
        return (
          <button
            key={mode}
            type="button"
            onClick={() => setTheme(mode)}
            aria-pressed={active}
            aria-label={label}
            title={label}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${
              active
                ? "bg-orange-600 text-white shadow-2xs"
                : "text-stone-700 hover:bg-orange-100 dark:text-stone-300 dark:hover:bg-stone-700"
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {!compact && <span className="hidden sm:inline">{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
