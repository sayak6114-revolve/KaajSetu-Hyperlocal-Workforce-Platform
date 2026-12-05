"use client";

import { Globe } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { LANGUAGE_LABELS, SUPPORTED_LANGUAGES } from "@/lib/i18n";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t("common.languageLabel")}
      className="inline-flex items-center gap-1 rounded-xl border border-orange-200 bg-orange-50/80 p-1 dark:border-stone-700 dark:bg-stone-800/80"
    >
      {!compact && (
        <span className="hidden items-center gap-1 pl-2 pr-1 text-[11px] font-semibold text-stone-600 sm:inline-flex dark:text-stone-300">
          <Globe className="h-3.5 w-3.5 text-orange-700 dark:text-orange-400" aria-hidden="true" />
          {t("common.languageLabel")}:
        </span>
      )}
      {SUPPORTED_LANGUAGES.map((code) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={active}
            lang={code}
            className={`min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${
              active
                ? "bg-orange-600 text-white shadow-2xs"
                : "text-stone-700 hover:bg-orange-100 dark:text-stone-300 dark:hover:bg-stone-700"
            }`}
          >
            {LANGUAGE_LABELS[code].nativeLabel}
          </button>
        );
      })}
    </div>
  );
}
