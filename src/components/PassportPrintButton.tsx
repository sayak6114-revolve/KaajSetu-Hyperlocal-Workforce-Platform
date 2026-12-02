"use client";

import { Printer } from "lucide-react";

export function PassportPrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 shadow hover:bg-amber-300"
    >
      <Printer className="h-4 w-4" />
      Print / Save PDF Card
    </button>
  );
}
