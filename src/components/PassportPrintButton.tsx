"use client";

import { Printer } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export function PassportPrintButton() {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-300 px-4 py-2 text-xs font-bold text-stone-950 shadow hover:bg-amber-200"
    >
      <Printer className="h-4 w-4" aria-hidden="true" />
      {t("passport.printPdf")}
    </button>
  );
}
