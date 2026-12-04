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
import { getDefaultRegionalLanguage } from "@/lib/i18n";
import { Cluster, Job, Worker } from "@/lib/types";

export default function DicKioskPage() {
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
        preferredLanguage: getDefaultRegionalLanguage(selectedCluster),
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
      setToast(
        `Registered & Verified ${data.worker.name}! Passport ${data.worker.passportCode} ready to print.`
      );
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
        language: worker?.preferredLanguage || getDefaultRegionalLanguage(job.clusterId),
        autoSignWorker: true,
      }),
    });
    const data = await res.json();
    if (res.ok && data.agreement) {
      await loadAll();
      setToast(
        `Kiosk operator confirmed job for ${worker?.name}: Work Order ${data.agreement.agreementCode} is now ACTIVE.`
      );
    }
  }

  const activeWorker = workers.find((w) => w.id === selectedWorkerId);
  const openJobs = jobs.filter((j) => j.status === "open" || j.status === "matched");

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="rounded-3xl bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#EA580C] p-6 text-white shadow-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
              <MonitorCheck className="h-4 w-4" />
              ASSISTED DISTRICT INDUSTRIES CENTRE (DIC) / ITI KIOSK DESK
            </div>
            <h1 className="mt-1 text-2xl font-extrabold">
              Walk-In Worker Assistance &amp; Instant Passport Kiosk
            </h1>
            <p className="text-xs text-orange-50 sm:text-sm">
              For field volunteers &amp; ITI/DIC staff helping workers without smartphones: instant
              ID-checked registration, printable QR Passport cards, and assisted job confirmation.
            </p>
          </div>
          <select
            value={selectedCluster}
            onChange={(e) => setSelectedCluster(e.target.value)}
            className="rounded-xl bg-[#FFFDF9] px-3.5 py-2 text-sm font-semibold text-stone-900"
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
          className="space-y-4 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 font-bold text-stone-900">
            <UserPlus className="h-5 w-5 text-orange-700" />
            1-Minute Kiosk Worker Check-In
          </h2>
          <div>
            <label className="block text-xs font-semibold text-stone-700">Worker Full Name</label>
            <input
              type="text"
              required
              placeholder="e.g., Dilip Karmakar"
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700">Mobile Phone</label>
              <input
                type="text"
                required
                placeholder="e.g., +91-98360-00000"
                value={quickPhone}
                onChange={(e) => setQuickPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Aadhaar Last 4 Digits
              </label>
              <input
                type="text"
                required
                maxLength={4}
                placeholder="e.g., 4821"
                value={quickIdLast4}
                onChange={(e) => setQuickIdLast4(e.target.value)}
                className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700">Trade Role</label>
              <input
                type="text"
                required
                placeholder="e.g., Machine Operator"
                value={quickTrade}
                onChange={(e) => setQuickTrade(e.target.value)}
                className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">Locality</label>
              <input
                type="text"
                required
                placeholder="e.g., Baltikuri, Howrah"
                value={quickLocality}
                onChange={(e) => setQuickLocality(e.target.value)}
                className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
          >
            <CheckCircle2 className="h-4 w-4" />
            Verify ID &amp; Issue QR Skill Passport
          </button>
        </form>

        {/* Right: Assisted Job Placement & Passport Print */}
        <div className="space-y-4 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-stone-900">
                Assisted Job Matching &amp; QR Card Desk
              </h2>
              <p className="text-xs text-stone-500">
                Select a walk-in worker to print their Skill Passport or confirm an open MSME shift.
              </p>
            </div>
            <select
              value={selectedWorkerId}
              onChange={(e) => setSelectedWorkerId(e.target.value)}
              className="rounded-xl border border-orange-200 bg-orange-50/70 px-3 py-2 text-xs font-semibold text-stone-900"
            >
              {workers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.passportCode})
                </option>
              ))}
            </select>
          </div>

          {activeWorker && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50/60 p-4">
              <div className="text-xs">
                <p className="text-sm font-bold text-stone-900">
                  {activeWorker.name} &bull; {activeWorker.primaryTrade}
                </p>
                <p className="text-stone-600">
                  Passport: <strong className="font-mono">{activeWorker.passportCode}</strong> &bull;
                  ID: {activeWorker.idProofType || "Aadhaar"} (XXXX-
                  {activeWorker.idProofLast4 || "0000"})
                </p>
              </div>
              <Link
                href={`/passport/${activeWorker.passportCode}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-300 px-3.5 py-2 text-xs font-bold text-stone-950 hover:bg-amber-200"
              >
                <Printer className="h-4 w-4" />
                Open &amp; Print QR Card
              </Link>
            </div>
          )}

          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wide text-stone-500">
              Open Local MSME Shifts ({openJobs.length})
            </p>
            {openJobs.map((job) => (
              <div
                key={job.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-orange-200 bg-white p-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-bold text-stone-900">{job.title}</p>
                  <p className="text-xs text-stone-600">
                    {job.msmeName} &bull; {job.durationDays} days &bull; ₹{job.dailyWageInr}/day
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAssistedAccept(job)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  Confirm for Worker
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-stone-500">
            <Award className="h-4 w-4 text-orange-700" />
            All kiosk-assisted placements trigger bilingual WhatsApp/SMS confirmation receipts.
          </div>
        </div>
      </div>
    </div>
  );
}
