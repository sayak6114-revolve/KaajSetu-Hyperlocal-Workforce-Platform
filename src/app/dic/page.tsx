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
import { Cluster, DistrictAnalytics, MSME, Worker } from "@/lib/types";

export default function DicAnalyticsPage() {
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
      <div className="flex flex-col gap-4 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-orange-700">
            <BarChart3 className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Institutional Analytics &amp; Verification Desk
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-stone-900">
            District Industries Centre (DIC) Livelihood Portal
          </h1>
          <p className="text-xs text-stone-600">
            Real-time cluster employment tracking, facilitation revenue sustainability, and
            ITI/Udyam verification approvals.
          </p>
        </div>

        <select
          value={selectedCluster}
          onChange={(e) => setSelectedCluster(e.target.value)}
          className="rounded-xl border border-orange-200 bg-orange-50/60 px-3.5 py-2.5 text-sm font-semibold text-stone-800"
        >
          <option value="">All Eastern Region Clusters</option>
          {clusters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.state})
            </option>
          ))}
        </select>
      </div>

      {analytics && (
        <>
          {/* Pilot Success KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Verified Workers</span>
                <Users className="h-4 w-4 text-orange-700" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-stone-900">
                {analytics.summary.verifiedWorkers}
              </p>
              <p className="mt-1 text-[11px] text-stone-500">
                Target: {analytics.pilotTargets.verifiedWorkersTarget}
              </p>
            </div>

            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Active MSMEs / Jobs</span>
                <ShieldCheck className="h-4 w-4 text-amber-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-stone-900">
                {analytics.summary.activeMsmes} / {analytics.summary.totalJobs}
              </p>
              <p className="mt-1 text-[11px] text-stone-500">
                Target: {analytics.pilotTargets.activeMsmesTarget}
              </p>
            </div>

            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Fill Rate</span>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-emerald-700">
                {analytics.summary.fillRatePct}%
              </p>
              <p className="mt-1 text-[11px] text-stone-500">
                Target: {analytics.pilotTargets.fillRateTarget}
              </p>
            </div>

            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Avg. Fill Time</span>
                <Clock className="h-4 w-4 text-orange-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-stone-900">
                {analytics.summary.avgVacancyFillHours} hrs
              </p>
              <p className="mt-1 text-[11px] text-stone-500">
                Target: {analytics.pilotTargets.fillTimeTarget}
              </p>
            </div>

            <div className="rounded-2xl border border-orange-300 bg-orange-50 p-4">
              <div className="flex items-center justify-between text-xs font-medium text-orange-900">
                <span>Worker Earnings</span>
                <IndianRupee className="h-4 w-4 text-orange-700" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-orange-950">
                ₹{analytics.summary.totalEarningsFacilitatedInr.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-orange-800">
                20-Wk: ₹{analytics.pilotTargets.earningsTargetInr.toLocaleString("en-IN")}+
              </p>
            </div>

            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4">
              <div className="flex items-center justify-between text-xs font-medium text-amber-900">
                <span>Platform Revenue</span>
                <Receipt className="h-4 w-4 text-amber-700" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-amber-950">
                ₹{analytics.summary.facilitationRevenueInr.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-amber-800">₹99–₹199 per hire</p>
            </div>
          </div>

          {/* Cluster Breakdown + Trade Supply/Demand */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5">
              <h2 className="font-bold text-stone-900">Cluster-Wise Livelihood Breakdown</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-orange-200 text-stone-500">
                      <th className="py-2 font-semibold">Industrial Cluster</th>
                      <th className="py-2 font-semibold">Workers</th>
                      <th className="py-2 font-semibold">MSMEs</th>
                      <th className="py-2 font-semibold">Jobs</th>
                      <th className="py-2 font-semibold text-right">Earnings (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-orange-100">
                    {analytics.byCluster.map((c) => (
                      <tr key={c.clusterId}>
                        <td className="py-3 font-semibold text-stone-900">
                          {c.clusterName}
                          <span className="block text-[11px] font-normal text-stone-500">
                            {c.state}
                          </span>
                        </td>
                        <td className="py-3">{c.verifiedWorkers}</td>
                        <td className="py-3">{c.msmes}</td>
                        <td className="py-3">{c.jobsPosted}</td>
                        <td className="py-3 text-right font-bold text-orange-800">
                          ₹{c.earningsInr.toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5">
              <h2 className="font-bold text-stone-900">Trade Supply vs. Active Demand</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-orange-200 text-stone-500">
                      <th className="py-2 font-semibold">Trade Role</th>
                      <th className="py-2 font-semibold">Verified Supply</th>
                      <th className="py-2 font-semibold">Open Demand</th>
                      <th className="py-2 font-semibold text-right">Avg. Daily Wage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-orange-100">
                    {analytics.byTrade.map((t) => (
                      <tr key={t.trade}>
                        <td className="py-2.5 font-semibold text-stone-900">{t.trade}</td>
                        <td className="py-2.5">{t.workersAvailable}</td>
                        <td className="py-2.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              t.openPositions > 0
                                ? "bg-amber-100 text-amber-900"
                                : "bg-orange-50 text-stone-600"
                            }`}
                          >
                            {t.openPositions} open
                          </span>
                        </td>
                        <td className="py-2.5 text-right font-semibold text-stone-800">
                          ₹{t.avgDailyWageInr}/day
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
        <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5">
          <h2 className="font-bold text-stone-900">
            ITI / DIC Worker Verification Queue ({pendingWorkers.length})
          </h2>
          <p className="text-xs text-stone-500">
            Approve self-serve workers after verifying ID proof, ITI/NSDC credentials, and prior
            work experience.
          </p>
          <div className="mt-4 space-y-3">
            {pendingWorkers.length === 0 ? (
              <p className="rounded-xl bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
                All registered workers in this cluster are verified!
              </p>
            ) : (
              pendingWorkers.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50/70 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-bold text-stone-900">
                      {w.name}{" "}
                      <span className="font-mono text-xs text-stone-500">({w.passportCode})</span>
                    </p>
                    <p className="text-xs text-stone-600">
                      {w.primaryTrade} &bull; {w.locality} &bull; ITI: {w.itiCertificateId || "N/A"}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      ID: {w.idProofType || "Aadhaar"} (XXXX-{w.idProofLast4 || "0000"}) &bull;{" "}
                      {w.priorExperiences.length} prior employer(s)
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/passport/${w.passportCode}`}
                      className="rounded-lg border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700"
                    >
                      Inspect Docs
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleVerifyWorker(w.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve &amp; Issue Passport
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5">
          <h2 className="font-bold text-stone-900">
            MSME Udyam Verification Queue ({pendingMsmes.length})
          </h2>
          <p className="text-xs text-stone-500">
            Validate Udyam Registration / GST before enterprises publish open shifts.
          </p>
          <div className="mt-4 space-y-3">
            {pendingMsmes.length === 0 ? (
              <p className="rounded-xl bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
                All MSMEs in this cluster are Udyam-verified!
              </p>
            ) : (
              pendingMsmes.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50/70 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-bold text-stone-900">{m.name}</p>
                    <p className="text-xs text-stone-600">
                      Udyam: <strong className="font-mono">{m.udyamId}</strong> &bull; GST:{" "}
                      {m.gstNumber}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleVerifyMsme(m.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verify Udyam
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
