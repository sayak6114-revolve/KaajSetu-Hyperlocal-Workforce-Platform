"use client";

import Link from "next/link";
import { Award, ArrowRight, KeyRound, MapPin } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { Cluster, Worker } from "@/lib/types";

export function DemoClient({
  workers,
  clusters,
}: {
  workers: Worker[];
  clusters: Cluster[];
}) {
  const { t } = useLanguage();

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-6 shadow-2xs dark:border-stone-800 dark:bg-stone-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 ring-1 ring-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800/60">
            {t("common.sampleData")}
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold text-stone-900 dark:text-stone-100">{t("demo.title")}</h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{t("demo.subtitle")}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            {t("demo.tryOtpLogin")}
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {workers.slice(0, 6).map((w) => {
          const cluster = clusters.find((c) => c.id === w.clusterId);
          return (
            <Link
              key={w.id}
              href={`/passport/${w.passportCode}`}
              className="group flex flex-col justify-between rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 shadow-2xs transition hover:border-orange-400 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-orange-600"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-orange-800 dark:text-orange-400">
                    {w.passportCode}
                  </span>
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-800/60">
                    {t("common.sampleData")}
                  </span>
                </div>
                <h2 className="text-base font-bold text-stone-900 group-hover:text-orange-700 dark:text-stone-100 dark:group-hover:text-orange-400">
                  {w.name}
                </h2>
                <p className="text-xs font-medium text-stone-700 dark:text-stone-300">
                  {w.primaryTrade} &bull; {w.experienceTier}
                </p>
                <p className="flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400">
                  <MapPin className="h-3.5 w-3.5 text-orange-700 dark:text-orange-400" aria-hidden="true" />
                  {w.locality} ({cluster?.state ?? ""})
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-orange-100 pt-3 text-xs font-bold text-orange-700 dark:border-stone-800 dark:text-orange-400">
                <span className="inline-flex items-center gap-1">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  {t("demo.viewSamplePassport")}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
