"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Monitor, Moon, Sun } from "lucide-react";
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
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const currentMeta = THEME_META[theme];
  const CurrentIcon = currentMeta.Icon;
  const currentLabel = t(currentMeta.labelKey);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t("common.themeLabel")}: ${currentLabel}`}
        title={`${t("common.themeLabel")}: ${currentLabel}`}
        className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-orange-200 bg-orange-50/80 px-2.5 py-2 text-xs font-bold text-stone-700 transition hover:bg-orange-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 dark:border-stone-700 dark:bg-stone-800/80 dark:text-stone-200 dark:hover:bg-stone-700"
      >
        <CurrentIcon
          className="h-4 w-4 shrink-0 text-orange-700 dark:text-orange-400"
          aria-hidden="true"
        />
        {!compact && <span className="hidden md:inline">{currentLabel}</span>}
        <ChevronDown
          className={`h-3.5 w-3.5 text-stone-500 transition-transform dark:text-stone-400 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t("common.themeLabel")}
          className="absolute right-0 z-50 mt-2 w-40 overflow-hidden rounded-xl border border-orange-200 bg-[#FFFDF9] p-1 shadow-lg ring-1 ring-black/5 dark:border-stone-700 dark:bg-stone-900 dark:ring-white/10"
        >
          <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            {t("common.themeLabel")}
          </div>
          {SUPPORTED_THEMES.map((mode) => {
            const { labelKey, Icon } = THEME_META[mode];
            const label = t(labelKey);
            const active = theme === mode;
            return (
              <button
                key={mode}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setTheme(mode);
                  setOpen(false);
                }}
                className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition ${
                  active
                    ? "bg-orange-600 text-white"
                    : "text-stone-700 hover:bg-orange-50 dark:text-stone-200 dark:hover:bg-stone-800"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {label}
                </span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
