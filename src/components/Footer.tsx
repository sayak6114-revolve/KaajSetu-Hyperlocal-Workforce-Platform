"use client";

import { useLanguage } from "@/components/LanguageProvider";

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="no-print border-t border-orange-200 bg-[#FFFDF9] py-5 text-xs text-stone-600 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="font-semibold text-orange-900 dark:text-orange-300">{t("common.footerLeft")}</p>
        <p>{t("common.footerRight")}</p>
      </div>
    </footer>
  );
}
