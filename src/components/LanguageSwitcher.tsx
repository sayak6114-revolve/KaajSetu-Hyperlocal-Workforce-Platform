"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { LANGUAGE_LABELS, SUPPORTED_LANGUAGES } from "@/lib/i18n";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useLanguage();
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

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t("common.languageLabel")}: ${LANGUAGE_LABELS[lang].nativeLabel}`}
        title={`${t("common.languageLabel")}: ${LANGUAGE_LABELS[lang].nativeLabel}`}
        className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-orange-200 bg-orange-50/80 px-2.5 py-2 text-xs font-bold text-stone-700 transition hover:bg-orange-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 dark:border-stone-700 dark:bg-stone-800/80 dark:text-stone-200 dark:hover:bg-stone-700"
      >
        <Globe className="h-4 w-4 shrink-0 text-orange-700 dark:text-orange-400" aria-hidden="true" />
        {!compact && (
          <span className="hidden sm:inline">{LANGUAGE_LABELS[lang].nativeLabel}</span>
        )}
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
          aria-label={t("common.languageLabel")}
          className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-xl border border-orange-200 bg-[#FFFDF9] p-1 shadow-lg ring-1 ring-black/5 dark:border-stone-700 dark:bg-stone-900 dark:ring-white/10"
        >
          <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            {t("common.languageLabel")}
          </div>
          {SUPPORTED_LANGUAGES.map((code) => {
            const active = lang === code;
            const info = LANGUAGE_LABELS[code];
            return (
              <button
                key={code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                lang={code}
                onClick={() => {
                  setLang(code);
                  setOpen(false);
                }}
                className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition ${
                  active
                    ? "bg-orange-600 text-white"
                    : "text-stone-700 hover:bg-orange-50 dark:text-stone-200 dark:hover:bg-stone-800"
                }`}
              >
                <span>
                  {info.nativeLabel}{" "}
                  <span
                    className={`text-[11px] font-normal ${
                      active ? "text-orange-100" : "text-stone-500 dark:text-stone-400"
                    }`}
                  >
                    ({info.label})
                  </span>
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
