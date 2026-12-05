"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  IndianRupee,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { Cluster, DistrictAnalytics, MSME, Worker } from "@/lib/types";

export default function DicAnalyticsPage() {
  const { t } = useLanguage();
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [selectedCluster, setSelectedCluster] = useState<string>("");
  const [analytics, setAnalytics] = useState<DistrictAnalytics | null>(null);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [msmes, setMsmes] = useState<MSME[]>([]);

  const loadAll = useCallback(async () => {
    const query = selectedCluster ? `?clusterId=${selectedCluster}` : "";
    const [cRes, aRes, wRes, mRes] = await Promise.all([
      fetch("/api/clusters"),
      fetch(`/api/analytics${query}`),
      fetch(`/api/workers${query}`),
      fetch(`/api/msmes${query}`),
    ]);
    const cData = await cRes.json();
    const aData = await aRes.json();
    const wData = await wRes.json();
    const mData = await mRes.json();

    setClusters(cData.clusters || []);
    setAnalytics(aData);
    setWorkers(wData.workers || []);
    setMsmes(mData.msmes || []);
  }, [selectedCluster]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleVerifyWorker(id: string) {
    await fetch("/api/workers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        action: "verify",
        verificationStatus: "verified",
        verificationSource: "Verified via DIC / ITI Coordinator Portal",
      }),
    });
    await loadAll();
  }

  async function handleVerifyMsme(id: string) {
    await fetch("/api/msmes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, verified: true }),
    });
    await loadAll();
  }

  const pendingWorkers = workers.filter((w) => w.verificationStatus !== "verified");
  const pendingMsmes = msmes.filter((m) => !m.verified);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 sm:flex-row sm:items-center sm:justify-between dark:border-stone-800 dark:bg-stone-900">
        <div>
          <div className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider">{t("dic.badge")}</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-stone-900 dark:text-stone-100">{t("dic.title")}</h1>
          <p className="text-xs text-stone-600 dark:text-stone-400">{t("dic.subtitle")}</p>
        </div>

        <select
          aria-label={t("onboard.clusterLabel")}
          value={selectedCluster}
          onChange={(e) => setSelectedCluster(e.target.value)}
          className="min-h-[44px] rounded-xl border border-orange-200 bg-orange-50/60 px-3.5 py-2.5 text-sm font-semibold text-stone-800 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
        >
          <option value="">{t("dic.allClusters")}</option>
          {clusters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.state})
            </option>
          ))}
        </select>
      </div>

      {analytics && (
        <>
          {/* District Employment KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4 dark:border-stone-800 dark:bg-stone-900">
              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                <span>{t("dic.kpiVerifiedWorkers")}</span>
                <Users className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-stone-900 dark:text-stone-100">
                {analytics.summary.verifiedWorkers}
              </p>
              <p className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">{t("dic.kpiVerifiedWorkersSub")}</p>
            </div>

            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4 dark:border-stone-800 dark:bg-stone-900">
              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                <span>{t("dic.kpiActiveMsmesJobs")}</span>
                <ShieldCheck className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-stone-900 dark:text-stone-100">
                {analytics.summary.activeMsmes}/{msmes.length} &bull; {analytics.summary.totalJobs}
              </p>
              <p className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">{t("dic.kpiActiveMsmesSub")}</p>
            </div>

            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4 dark:border-stone-800 dark:bg-stone-900">
              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                <span>{t("dic.kpiFillRate")}</span>
                <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                {analytics.summary.fillRatePct}%
              </p>
              <p className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">{t("dic.kpiFillRateSub")}</p>
            </div>

            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4 dark:border-stone-800 dark:bg-stone-900">
              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                <span>{t("dic.kpiAvgFillTime")}</span>
                <Clock className="h-4 w-4 text-orange-600 dark:text-orange-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-stone-900 dark:text-stone-100">
                {analytics.summary.avgVacancyFillHours} hrs
              </p>
              <p className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">{t("dic.kpiAvgFillTimeSub")}</p>
            </div>

            <div className="rounded-2xl border border-orange-300 bg-orange-50 p-4 dark:border-orange-800/60 dark:bg-orange-950/40">
              <div className="flex items-center justify-between text-xs font-medium text-orange-900 dark:text-orange-200">
                <span>{t("dic.kpiWorkerEarnings")}</span>
                <IndianRupee className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-orange-950 dark:text-orange-100">
                ₹{analytics.summary.totalEarningsFacilitatedInr.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-orange-800 dark:text-orange-300">{t("dic.kpiWorkerEarningsSub")}</p>
            </div>

            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800/60 dark:bg-amber-950/40">
              <div className="flex items-center justify-between text-xs font-medium text-amber-900 dark:text-amber-200">
                <span>{t("dic.kpiPlatformRevenue")}</span>
                <Receipt className="h-4 w-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-amber-950 dark:text-amber-100">
                ₹{analytics.summary.facilitationRevenueInr.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-amber-800 dark:text-amber-300">{t("dic.kpiPlatformRevenueSub")}</p>
            </div>
          </div>

          {/* Cluster Breakdown + Trade Supply/Demand */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 dark:border-stone-800 dark:bg-stone-900">
              <h2 className="font-bold text-stone-900 dark:text-stone-100">{t("dic.clusterBreakdownTitle")}</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-orange-200 text-stone-500 dark:border-stone-800 dark:text-stone-400">
                      <th className="py-2 font-semibold">{t("dic.colCluster")}</th>
                      <th className="py-2 font-semibold">{t("dic.colWorkers")}</th>
                      <th className="py-2 font-semibold">{t("dic.colMsmes")}</th>
                      <th className="py-2 font-semibold">{t("dic.colJobs")}</th>
                      <th className="py-2 font-semibold text-right">{t("dic.colEarnings")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-orange-100 dark:divide-stone-800">
                    {analytics.byCluster.map((c) => (
                      <tr key={c.clusterId}>
                        <td className="py-3 font-semibold text-stone-900 dark:text-stone-100">
                          {c.clusterName}
                          <span className="block text-[11px] font-normal text-stone-500 dark:text-stone-400">
                            {c.state}
                          </span>
                        </td>
                        <td className="py-3">{c.verifiedWorkers}</td>
                        <td className="py-3">{c.msmes}</td>
                        <td className="py-3">{c.jobsPosted}</td>
                        <td className="py-3 text-right font-bold text-orange-800 dark:text-orange-400">
                          ₹{c.earningsInr.toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 dark:border-stone-800 dark:bg-stone-900">
              <h2 className="font-bold text-stone-900 dark:text-stone-100">{t("dic.tradeMatrixTitle")}</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-orange-200 text-stone-500 dark:border-stone-800 dark:text-stone-400">
                      <th className="py-2 font-semibold">{t("dic.colTrade")}</th>
                      <th className="py-2 font-semibold">{t("dic.colSupply")}</th>
                      <th className="py-2 font-semibold">{t("dic.colDemand")}</th>
                      <th className="py-2 font-semibold text-right">{t("dic.colAvgWage")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-orange-100 dark:divide-stone-800">
                    {analytics.byTrade.map((tr) => (
                      <tr key={tr.trade}>
                        <td className="py-2.5 font-semibold text-stone-900 dark:text-stone-100">{tr.trade}</td>
                        <td className="py-2.5">{tr.workersAvailable}</td>
                        <td className="py-2.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              tr.openPositions > 0
                                ? "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
                                : "bg-orange-50 text-stone-600 dark:bg-stone-800 dark:text-stone-300"
                            }`}
                          >
                            {t("dic.openPositionsTag", { count: tr.openPositions })}
                          </span>
                        </td>
                        <td className="py-2.5 text-right font-semibold text-stone-800 dark:text-stone-200">
                          ₹{tr.avgDailyWageInr}
                          {t("common.perDay")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}

      {/* DIC / ITI Verification Approval Queue */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 dark:border-stone-800 dark:bg-stone-900">
          <h2 className="font-bold text-stone-900 dark:text-stone-100">
            {t("dic.workerQueueTitle")} ({pendingWorkers.length})
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400">{t("dic.workerQueueHint")}</p>
          <div className="mt-4 space-y-3">
            {pendingWorkers.length === 0 ? (
              <p className="rounded-xl bg-emerald-50 p-4 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                {t("dic.allWorkersVerified")}
              </p>
            ) : (
              pendingWorkers.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50/70 p-4 sm:flex-row sm:items-center dark:border-amber-800/60 dark:bg-amber-950/30"
                >
                  <div>
                    <p className="font-bold text-stone-900 dark:text-stone-100">
                      {w.name}{" "}
                      <span className="font-mono text-xs text-stone-500 dark:text-stone-400">({w.passportCode})</span>
                    </p>
                    <p className="text-xs text-stone-600 dark:text-stone-300">
                      {w.primaryTrade} &bull; {w.locality} &bull; {w.itiCertificateId || "N/A"}
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400">
                      {w.idProofType || "Aadhaar"} (XXXX-{w.idProofLast4 || "0000"}) &bull;{" "}
                      {w.priorExperiences.length}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/passport/${w.passportCode}`}
                      className="inline-flex min-h-[40px] items-center rounded-lg border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
                    >
                      {t("dic.inspectDocs")}
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleVerifyWorker(w.id)}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("dic.approvePassport")}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 dark:border-stone-800 dark:bg-stone-900">
          <h2 className="font-bold text-stone-900 dark:text-stone-100">
            {t("dic.msmeQueueTitle")} ({pendingMsmes.length})
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400">{t("dic.msmeQueueHint")}</p>
          <div className="mt-4 space-y-3">
            {pendingMsmes.length === 0 ? (
              <p className="rounded-xl bg-emerald-50 p-4 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                {t("dic.allMsmesVerified")}
              </p>
            ) : (
              pendingMsmes.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50/70 p-4 sm:flex-row sm:items-center dark:border-amber-800/60 dark:bg-amber-950/30"
                >
                  <div>
                    <p className="font-bold text-stone-900 dark:text-stone-100">{m.name}</p>
                    <p className="text-xs text-stone-600 dark:text-stone-300">
                      <strong className="font-mono">{m.udyamId}</strong> &bull; {m.gstNumber}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleVerifyMsme(m.id)}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("dic.verifyUdyam")}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
