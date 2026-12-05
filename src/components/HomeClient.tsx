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
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#431407] via-[#7C2D12] to-[#C2410C] p-6 text-white shadow-xl sm:p-10">
        {/* Decorative 2-15 km hyperlocal cluster radar SVG */}
        <svg
          viewBox="0 0 800 320"
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 h-full w-full opacity-25 lg:w-3/4"
          preserveAspectRatio="xMaxYMid slice"
        >
          <g stroke="#FED7AA" strokeOpacity="0.16" strokeWidth="1">
            <line x1="200" y1="0" x2="200" y2="320" />
            <line x1="360" y1="0" x2="360" y2="320" />
            <line x1="520" y1="0" x2="520" y2="320" />
            <line x1="680" y1="0" x2="680" y2="320" />
            <line x1="120" y1="80" x2="800" y2="80" />
            <line x1="120" y1="160" x2="800" y2="160" />
            <line x1="120" y1="240" x2="800" y2="240" />
          </g>
          <circle cx="520" cy="155" r="130" stroke="#FDBA74" strokeOpacity="0.25" strokeDasharray="5 5" fill="none" />
          <circle cx="520" cy="155" r="85" stroke="#FBBF24" strokeOpacity="0.32" strokeDasharray="4 4" fill="none" />
          <circle cx="520" cy="155" r="42" stroke="#FDE68A" strokeOpacity="0.45" fill="none" />
          <line x1="520" y1="155" x2="385" y2="92" stroke="#FBBF24" strokeOpacity="0.7" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="520" y1="155" x2="645" y2="85" stroke="#34D399" strokeOpacity="0.7" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="520" y1="155" x2="405" y2="235" stroke="#FDBA74" strokeOpacity="0.6" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="520" cy="155" r="10" fill="#FBBF24" />
          <circle cx="385" cy="92" r="6" fill="#34D399" />
          <circle cx="645" cy="85" r="6" fill="#FBBF24" />
          <circle cx="405" cy="235" r="5.5" fill="#FB923C" />
        </svg>

        <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-100 ring-1 ring-white/25">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              {t("home.badge")}
            </div>

            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-amber-200/40">
                <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" aria-hidden="true">
                  <path
                    d="M5 20C5 13.9249 9.92487 9 16 9C22.0751 9 27 13.9249 27 20"
                    stroke="#FBBF24"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path d="M4 23H28" stroke="#FFFBF5" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="10" cy="17" r="2" fill="#FFFBF5" />
                  <circle cx="22" cy="17" r="2" fill="#FFFBF5" />
                </svg>
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
                  Karmajeevi &bull; কর্মজীবী &bull; कर्मजीवी
                </p>
                <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
                  {t("home.heroTitle")}
                </h1>
              </div>
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-orange-50 sm:text-base">
              {t("home.heroSubtitle")}
            </p>

            <div className="flex flex-wrap gap-2 text-[11px] font-bold tracking-wide text-amber-100">
              <span className="rounded-lg bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
                3 INDUSTRIAL CLUSTERS
              </span>
              <span className="rounded-lg bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
                2–15 KM RADIUS
              </span>
              <span className="rounded-lg bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
                BN | HI | EN
              </span>
              <span className="rounded-lg bg-amber-400/20 px-3 py-1.5 text-amber-200 ring-1 ring-amber-300/40">
                QR SKILL PASSPORT
              </span>
            </div>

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
