"use client";

import Link from "next/link";
import {
  Award,
  BarChart3,
  CheckCircle2,
  FileCheck2,
  KeyRound,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { Cluster, DistrictAnalytics } from "@/lib/types";

export function HomeClient({
  clusters,
  analytics,
}: {
  clusters: Cluster[];
  analytics: DistrictAnalytics;
}) {
  const { t } = useLanguage();
  const totalMsmes = analytics.byCluster.reduce((sum, c) => sum + c.msmes, 0);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#9A3412] via-[#C2410C] to-[#EA580C] p-6 text-white shadow-lg sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-100 ring-1 ring-white/25">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              {t("home.badge")}
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t("home.heroTitle")}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-orange-50 sm:text-base">
              {t("home.heroSubtitle")}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FFFDF9] px-5 py-3 text-sm font-bold text-orange-800 shadow hover:bg-amber-100"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                {t("home.ctaLogin")}
              </Link>
              <Link
                href="/onboard"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-stone-950 shadow hover:bg-amber-300"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                {t("home.ctaOnboard")}
              </Link>
              <Link
                href="/demo"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/25"
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                {t("home.ctaDemo")}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="rounded-2xl bg-[#FFFDF9]/15 p-4 ring-1 ring-white/25 backdrop-blur-xs">
              <p className="text-xs text-orange-100">{t("home.statWorkers")}</p>
              <p className="mt-1 text-2xl font-bold">{analytics.summary.verifiedWorkers}</p>
              <p className="mt-1 text-[11px] text-amber-200">{t("home.statWorkersHint")}</p>
            </div>
            <div className="rounded-2xl bg-[#FFFDF9]/15 p-4 ring-1 ring-white/25 backdrop-blur-xs">
              <p className="text-xs text-orange-100">{t("home.statMsmes")}</p>
              <p className="mt-1 text-2xl font-bold">{totalMsmes}</p>
              <p className="mt-1 text-[11px] text-orange-100">
                {t("home.statMsmesHint", {
                  verified: analytics.summary.activeMsmes,
                  total: totalMsmes,
                })}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFFDF9]/15 p-4 ring-1 ring-white/25 backdrop-blur-xs">
              <p className="text-xs text-orange-100">{t("home.statFillTime")}</p>
              <p className="mt-1 text-2xl font-bold">
                {analytics.summary.avgVacancyFillHours} hrs
              </p>
              <p className="mt-1 text-[11px] text-amber-200">{t("home.statFillTimeHint")}</p>
            </div>
            <div className="rounded-2xl bg-[#FFFDF9]/15 p-4 ring-1 ring-white/25 backdrop-blur-xs">
              <p className="text-xs text-orange-100">{t("home.statEarnings")}</p>
              <p className="mt-1 text-2xl font-bold">
                ₹{analytics.summary.totalEarningsFacilitatedInr.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-orange-100">{t("home.statEarningsHint")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Regional Industrial Clusters */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">{t("home.clustersTitle")}</h2>
            <p className="text-sm text-stone-600 dark:text-stone-400">{t("home.clustersSubtitle")}</p>
          </div>
          <Link
            href="/demo"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-orange-200 bg-[#FFFDF9] px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-orange-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            <BarChart3 className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
            {t("home.ctaPassport")}
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {clusters.map((cluster) => {
            const stats = analytics.byCluster.find((b) => b.clusterId === cluster.id);
            return (
              <div
                key={cluster.id}
                className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 shadow-2xs dark:border-stone-800 dark:bg-stone-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-semibold text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {cluster.state}
                      </span>
                    </div>
                    <h3 className="mt-2 font-bold text-stone-900 dark:text-stone-100">{cluster.name}</h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400">{cluster.dicOfficeName}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {cluster.dominantTrades.slice(0, 4).map((trade) => (
                    <span
                      key={trade}
                      className="rounded-md bg-orange-50 px-2 py-1 text-[11px] font-medium text-stone-700 ring-1 ring-orange-100 dark:bg-stone-800 dark:text-stone-300 dark:ring-stone-700"
                    >
                      {trade}
                    </span>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-orange-100 pt-3 text-center text-xs dark:border-stone-800">
                  <div>
                    <p className="text-stone-500 dark:text-stone-400">{t("home.clusterWorkers")}</p>
                    <p className="font-bold text-stone-900 dark:text-stone-100">{stats?.verifiedWorkers ?? 0}</p>
                  </div>
                  <div>
                    <p className="text-stone-500 dark:text-stone-400">{t("home.clusterMsmes")}</p>
                    <p className="font-bold text-stone-900 dark:text-stone-100">{stats?.msmes ?? 0}</p>
                  </div>
                  <div>
                    <p className="text-stone-500 dark:text-stone-400">{t("home.clusterJobs")}</p>
                    <p className="font-bold text-stone-900 dark:text-stone-100">{stats?.jobsPosted ?? 0}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Architecture & Sustainability */}
      <section className="grid gap-6 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-6 lg:grid-cols-2 dark:border-stone-800 dark:bg-stone-900">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <h3 className="font-bold text-stone-900 dark:text-stone-100">{t("home.trustTitle")}</h3>
          </div>
          <ul className="space-y-2 text-sm text-stone-600 dark:text-stone-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" aria-hidden="true" />
              <span>
                <strong>{t("home.trustMsmeTitle")}</strong> {t("home.trustMsmeBody")}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" aria-hidden="true" />
              <span>
                <strong>{t("home.trustWorkerTitle")}</strong> {t("home.trustWorkerBody")}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" aria-hidden="true" />
              <span>
                <strong>{t("home.trustDisputeTitle")}</strong> {t("home.trustDisputeBody")}
              </span>
            </li>
          </ul>
        </div>

        <div className="space-y-3 rounded-xl border border-orange-100 bg-orange-50/70 p-5 dark:border-stone-800 dark:bg-stone-800/60">
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
            <FileCheck2 className="h-5 w-5" aria-hidden="true" />
            <h3 className="font-bold text-stone-900 dark:text-stone-100">{t("home.modelTitle")}</h3>
          </div>
          <p className="text-sm text-stone-700 dark:text-stone-300">{t("home.modelBody")}</p>
          <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
            <div className="rounded-lg bg-[#FFFDF9] p-2.5 ring-1 ring-orange-200 dark:bg-stone-900 dark:ring-stone-700">
              <p className="text-stone-500 dark:text-stone-400">{t("home.jobPostingLabel")}</p>
              <p className="font-bold text-orange-700 dark:text-orange-400">{t("common.free")}</p>
            </div>
            <div className="rounded-lg bg-[#FFFDF9] p-2.5 ring-1 ring-orange-200 dark:bg-stone-900 dark:ring-stone-700">
              <p className="text-stone-500 dark:text-stone-400">{t("home.perHireFeeLabel")}</p>
              <p className="font-bold text-stone-900 dark:text-stone-100">₹99–₹199</p>
            </div>
            <div className="rounded-lg bg-[#FFFDF9] p-2.5 ring-1 ring-orange-200 dark:bg-stone-900 dark:ring-stone-700">
              <p className="text-stone-500 dark:text-stone-400">{t("home.workerAccessLabel")}</p>
              <p className="font-bold text-orange-700 dark:text-orange-400">{t("common.free")}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
