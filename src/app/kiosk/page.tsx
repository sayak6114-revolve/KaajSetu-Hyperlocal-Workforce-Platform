"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  MonitorCheck,
  Printer,
  Send,
  UserPlus,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { Cluster, Job, Worker } from "@/lib/types";

export default function DicKioskPage() {
  const { lang, t } = useLanguage();
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedCluster, setSelectedCluster] = useState("howrah-eng");
  const [selectedWorkerId, setSelectedWorkerId] = useState("");
  const [quickName, setQuickName] = useState("");
  const [quickPhone, setQuickPhone] = useState("");
  const [quickTrade, setQuickTrade] = useState("");
  const [quickLocality, setQuickLocality] = useState("");
  const [quickIdLast4, setQuickIdLast4] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const [cRes, wRes, jRes] = await Promise.all([
      fetch("/api/clusters"),
      fetch("/api/workers"),
      fetch("/api/jobs"),
    ]);
    const cData = await cRes.json();
    const wData = await wRes.json();
    const jData = await jRes.json();

    const loadedWorkers: Worker[] = wData.workers || [];
    setClusters(cData.clusters || []);
    setWorkers(loadedWorkers);
    setJobs(jData.jobs || []);
    setSelectedWorkerId((prev) => prev || loadedWorkers[0]?.id || "");
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleQuickKioskRegister(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/workers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: quickName,
        phone: quickPhone,
        clusterId: selectedCluster,
        preferredLanguage: lang,
        primaryTrade: quickTrade,
        skills: [quickTrade, "Safety Compliance", "Shop-Floor Ops"],
        experienceYears: 4,
        experienceTier: "Skilled",
        dailyRateInr: 700,
        locality: quickLocality,
        idProofType: "Aadhaar",
        idProofLast4: quickIdLast4,
        assistedBy: "DIC Assisted Kiosk Operator",
      }),
    });
    const data = await res.json();
    if (res.ok && data.worker) {
      setQuickName("");
      setQuickPhone("");
      setQuickTrade("");
      setQuickLocality("");
      setQuickIdLast4("");
      await loadAll();
      setSelectedWorkerId(data.worker.id);
      setToast(`${data.worker.name} (${data.worker.passportCode})`);
    }
  }

  async function handleAssistedAccept(job: Job) {
    if (!selectedWorkerId) return;
    const worker = workers.find((w) => w.id === selectedWorkerId);
    const res = await fetch("/api/agreements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobId: job.id,
        workerId: selectedWorkerId,
        language: worker?.preferredLanguage || lang,
        autoSignWorker: true,
      }),
    });
    const data = await res.json();
    if (res.ok && data.agreement) {
      await loadAll();
      setToast(`${worker?.name}: ${data.agreement.agreementCode}`);
    }
  }

  const activeWorker = workers.find((w) => w.id === selectedWorkerId);
  const openJobs = jobs.filter((j) => j.status === "open" || j.status === "matched");

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {toast && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="min-h-[36px] px-2 text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-300"
          >
            {t("common.dismiss")}
          </button>
        </div>
      )}

      <div className="rounded-3xl bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#EA580C] p-6 text-white shadow-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
              <MonitorCheck className="h-4 w-4" aria-hidden="true" />
              {t("kiosk.badge")}
            </div>
            <h1 className="mt-1 text-2xl font-extrabold">{t("kiosk.title")}</h1>
            <p className="text-xs text-orange-50 sm:text-sm">{t("kiosk.subtitle")}</p>
          </div>
          <select
            aria-label={t("onboard.clusterLabel")}
            value={selectedCluster}
            onChange={(e) => setSelectedCluster(e.target.value)}
            className="min-h-[44px] rounded-xl bg-[#FFFDF9] px-3.5 py-2 text-sm font-semibold text-stone-900 dark:bg-stone-900 dark:text-stone-100"
          >
            {clusters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.dicOfficeName}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Rapid Kiosk Registration */}
        <form
          onSubmit={handleQuickKioskRegister}
          className="space-y-4 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 lg:col-span-5 dark:border-stone-800 dark:bg-stone-900"
        >
          <h2 className="flex items-center gap-2 font-bold text-stone-900 dark:text-stone-100">
            <UserPlus className="h-5 w-5 text-orange-700 dark:text-orange-400" aria-hidden="true" />
            {t("kiosk.formTitle")}
          </h2>
          <div>
            <label htmlFor="kiosk-name" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("kiosk.fullNameLabel")}
            </label>
            <input
              id="kiosk-name"
              type="text"
              required
              placeholder="Dilip Karmakar"
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="kiosk-phone" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                {t("kiosk.mobileLabel")}
              </label>
              <input
                id="kiosk-phone"
                type="text"
                required
                placeholder="+91-98360-00000"
                value={quickPhone}
                onChange={(e) => setQuickPhone(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
            <div>
              <label htmlFor="kiosk-id4" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                {t("kiosk.aadhaarLast4Label")}
              </label>
              <input
                id="kiosk-id4"
                type="text"
                required
                maxLength={4}
                placeholder="4821"
                value={quickIdLast4}
                onChange={(e) => setQuickIdLast4(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 font-mono text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="kiosk-trade" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                {t("kiosk.tradeRoleLabel")}
              </label>
              <input
                id="kiosk-trade"
                type="text"
                required
                placeholder="Machine Operator"
                value={quickTrade}
                onChange={(e) => setQuickTrade(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
            <div>
              <label htmlFor="kiosk-locality" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                {t("kiosk.localityLabel")}
              </label>
              <input
                id="kiosk-locality"
                type="text"
                required
                placeholder="Baltikuri, Howrah"
                value={quickLocality}
                onChange={(e) => setQuickLocality(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
          </div>
          <button
            type="submit"
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {t("kiosk.submitBtn")}
          </button>
        </form>

        {/* Right: Assisted Job Placement & Passport Print */}
        <div className="space-y-4 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 lg:col-span-7 dark:border-stone-800 dark:bg-stone-900">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-stone-900 dark:text-stone-100">{t("kiosk.deskTitle")}</h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">{t("kiosk.deskSubtitle")}</p>
            </div>
            <select
              aria-label={t("auth.roleWorker")}
              value={selectedWorkerId}
              onChange={(e) => setSelectedWorkerId(e.target.value)}
              className="min-h-[44px] rounded-xl border border-orange-200 bg-orange-50/70 px-3 py-2 text-xs font-semibold text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            >
              {workers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.passportCode})
                </option>
              ))}
            </select>
          </div>

          {activeWorker && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50/60 p-4 dark:border-stone-800 dark:bg-stone-800/70">
              <div className="text-xs">
                <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {activeWorker.name} &bull; {activeWorker.primaryTrade}
                </p>
                <p className="text-stone-600 dark:text-stone-400">
                  <strong className="font-mono">{activeWorker.passportCode}</strong> &bull;{" "}
                  {activeWorker.idProofType || "Aadhaar"} (XXXX-
                  {activeWorker.idProofLast4 || "0000"})
                </p>
              </div>
              <Link
                href={`/passport/${activeWorker.passportCode}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-300 px-3.5 py-2 text-xs font-bold text-stone-950 hover:bg-amber-200"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                {t("kiosk.openPrintCard")}
              </Link>
            </div>
          )}

          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wide text-stone-500 dark:text-stone-400">
              {t("kiosk.openShiftsHeading")} ({openJobs.length})
            </p>
            {openJobs.map((job) => (
              <div
                key={job.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-orange-200 bg-white p-3.5 sm:flex-row sm:items-center dark:border-stone-800 dark:bg-stone-800/70"
              >
                <div>
                  <p className="text-sm font-bold text-stone-900 dark:text-stone-100">{job.title}</p>
                  <p className="text-xs text-stone-600 dark:text-stone-400">
                    {job.msmeName} &bull; {job.durationDays} {t("common.days")} &bull; ₹
                    {job.dailyWageInr}
                    {t("common.perDay")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAssistedAccept(job)}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-700"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("kiosk.confirmForWorker")}
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
            <Award className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
            {t("kiosk.receiptNote")}
          </div>
        </div>
      </div>
    </div>
  );
}
