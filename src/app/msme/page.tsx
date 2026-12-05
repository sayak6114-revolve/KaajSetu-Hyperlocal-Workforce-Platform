"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  Cpu,
  CreditCard,
  FileSignature,
  MapPin,
  MessageSquare,
  Plus,
  Receipt,
  Search,
  ShieldAlert,
  Star,
  Users,
} from "lucide-react";
import { AgreementModal } from "@/components/AgreementModal";
import { ClusterMap } from "@/components/ClusterMap";
import { useLanguage } from "@/components/LanguageProvider";
import { getAllowedLanguagesForCluster } from "@/lib/i18n";
import {
  BillingInvoice,
  ExperienceTier,
  Job,
  MSME,
  MatchedWorker,
  NotificationLog,
  WorkAgreement,
} from "@/lib/types";

function addDays(offset: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

export default function MsmePortalPage() {
  const { lang, t } = useLanguage();
  const [msmes, setMsmes] = useState<MSME[]>([]);
  const [selectedMsmeId, setSelectedMsmeId] = useState<string>("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [matches, setMatches] = useState<MatchedWorker[]>([]);
  const [matchEngineName, setMatchEngineName] = useState<string>("kaajsetu-matcher");
  const [radiusFilter, setRadiusFilter] = useState<number>(10);
  const [agreements, setAgreements] = useState<WorkAgreement[]>([]);
  const [invoices, setInvoices] = useState<BillingInvoice[]>([]);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [activeAgreement, setActiveAgreement] = useState<WorkAgreement | null>(null);
  const [showPostForm, setShowPostForm] = useState(false);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // New job form state
  const [title, setTitle] = useState("2 CNC & Lathe Machine Operators (10-Day Batch)");
  const [requiredTrade, setRequiredTrade] = useState("Machine Operator");
  const [requiredSkills, setRequiredSkills] = useState("Lathe Machine, CNC Turning, Vernier Caliper");
  const [experienceTier, setExperienceTier] = useState<ExperienceTier>("Skilled");
  const [workersNeeded, setWorkersNeeded] = useState(2);
  const [startDate, setStartDate] = useState(addDays(1));
  const [endDate, setEndDate] = useState(addDays(10));
  const [dailyWageInr, setDailyWageInr] = useState(720);
  const [radiusKm, setRadiusKm] = useState(10);
  const [scopeEn, setScopeEn] = useState(
    "Operate lathe and CNC turning machines for 10-day production batch. Safety PPE provided on shop floor."
  );

  const selectedMsme = useMemo(
    () => msmes.find((m) => m.id === selectedMsmeId) ?? msmes[0],
    [msmes, selectedMsmeId]
  );

  const msmeJobs = useMemo(
    () => (selectedMsme ? jobs.filter((j) => j.msmeId === selectedMsme.id) : []),
    [jobs, selectedMsme]
  );

  const selectedJob = useMemo(
    () => msmeJobs.find((j) => j.id === selectedJobId) ?? msmeJobs[0],
    [msmeJobs, selectedJobId]
  );

  const loadData = useCallback(async () => {
    const [mRes, jRes, aRes, bRes, nRes] = await Promise.all([
      fetch("/api/msmes"),
      fetch("/api/jobs"),
      fetch("/api/agreements"),
      fetch("/api/billing"),
      fetch("/api/notifications?limit=6"),
    ]);
    const mData = await mRes.json();
    const jData = await jRes.json();
    const aData = await aRes.json();
    const bData = await bRes.json();
    const nData = await nRes.json();

    const loadedMsmes: MSME[] = mData.msmes || [];
    const loadedJobs: Job[] = jData.jobs || [];
    setMsmes(loadedMsmes);
    setJobs(loadedJobs);
    setAgreements(aData.agreements || []);
    setInvoices(bData.invoices || []);
    setNotifications(nData.notifications || []);

    setSelectedMsmeId((prev) => prev || loadedMsmes[0]?.id || "");
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === "#post") {
        setShowPostForm(true);
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  useEffect(() => {
    if (selectedMsme) {
      const firstJob = jobs.find((j) => j.msmeId === selectedMsme.id);
      if (firstJob && !msmeJobs.some((j) => j.id === selectedJobId)) {
        setSelectedJobId(firstJob.id);
        setRadiusFilter(firstJob.radiusKm);
      }
    }
  }, [selectedMsme, jobs, msmeJobs, selectedJobId]);

  const fetchMatches = useCallback(async (jobId: string, radius: number) => {
    if (!jobId) {
      setMatches([]);
      return;
    }
    setLoadingMatches(true);
    try {
      const res = await fetch(`/api/jobs/${jobId}/match?radiusKm=${radius}`);
      const data = await res.json();
      setMatches(data.matches || []);
      setMatchEngineName(data.engine || "kaajsetu-matcher");
    } finally {
      setLoadingMatches(false);
    }
  }, []);

  useEffect(() => {
    if (selectedJob) {
      fetchMatches(selectedJob.id, radiusFilter);
    } else {
      setMatches([]);
    }
  }, [selectedJob, radiusFilter, fetchMatches]);

  async function handlePostJob(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedMsme) return;

    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        msmeId: selectedMsme.id,
        title,
        requiredTrade,
        requiredSkills,
        experienceTier,
        workersNeeded,
        startDate,
        endDate,
        dailyWageInr,
        radiusKm,
        scopeEn,
      }),
    });

    const data = await res.json();
    if (res.ok && data.job) {
      setShowPostForm(false);
      await loadData();
      setSelectedJobId(data.job.id);
      setRadiusFilter(data.job.radiusKm);
      setToast(`${t("msme.postRequirement")} ✓ (${data.job.radiusKm} ${t("common.km")})`);
    }
  }

  async function handleIssueAgreement(worker: MatchedWorker) {
    if (!selectedJob) return;
    const workerClusterAllowed = getAllowedLanguagesForCluster(selectedJob.clusterId);
    const agreementLang = workerClusterAllowed.includes(lang)
      ? lang
      : workerClusterAllowed[0];

    const res = await fetch("/api/agreements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobId: selectedJob.id,
        workerId: worker.workerId,
        language: agreementLang,
        autoSignWorker: false,
      }),
    });
    const data = await res.json();
    if (res.ok && data.agreement) {
      await loadData();
      setActiveAgreement(data.agreement);
      setToast(`${data.agreement.agreementCode} -> ${worker.name}`);
    }
  }

  async function handlePayInvoice(inv: BillingInvoice) {
    const res = await fetch("/api/billing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: inv.id, paymentMethod: "UPI (Razorpay Sandbox)" }),
    });
    const data = await res.json();
    if (res.ok && data.invoice) {
      await loadData();
      setToast(`${data.invoice.invoiceCode} — ₹${data.invoice.amountInr} (${data.invoice.transactionRef})`);
    }
  }

  const msmeAgreements = useMemo(
    () => agreements.filter((a) => !selectedMsme || a.msmeId === selectedMsme.id),
    [agreements, selectedMsme]
  );

  const msmeInvoices = useMemo(
    () => invoices.filter((inv) => !selectedMsme || inv.msmeId === selectedMsme.id),
    [invoices, selectedMsme]
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {toast && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-orange-300 bg-orange-50 px-4 py-3 text-sm font-medium text-orange-950 dark:border-orange-800/60 dark:bg-orange-950/40 dark:text-orange-200"
        >
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
            {toast}
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="min-h-[36px] px-2 text-xs font-bold text-orange-700 hover:underline dark:text-orange-300"
          >
            {t("common.dismiss")}
          </button>
        </div>
      )}

      {/* Top MSME Header & Switcher */}
      <div className="flex flex-col gap-4 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 shadow-2xs lg:flex-row lg:items-center lg:justify-between dark:border-stone-800 dark:bg-stone-900">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-400">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">{t("msme.portalTitle")}</h1>
            {selectedMsme?.verified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-800/60">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {t("msme.udyamVerifiedLabel", { id: selectedMsme.udyamId })}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-800/60">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                {t("msme.verificationPendingLabel")}
              </span>
            )}
          </div>
          <p className="text-xs text-stone-600 dark:text-stone-400">{t("msme.portalSubtitle")}</p>
          {selectedMsme && (
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {selectedMsme.address} &bull; {selectedMsme.gstNumber} &bull;{" "}
              <strong>{selectedMsme.trustRating}/5</strong> ({selectedMsme.totalHires})
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label={t("auth.roleMsme")}
            value={selectedMsmeId}
            onChange={(e) => {
              setSelectedMsmeId(e.target.value);
              setSelectedJobId("");
            }}
            className="min-h-[44px] rounded-xl border border-orange-200 bg-orange-50/50 px-3 py-2 text-sm font-medium text-stone-800 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
          >
            {msmes.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.verified ? t("common.verified") : t("common.pending")})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowPostForm((v) => !v)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-orange-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t("msme.postRequirement")}
          </button>
        </div>
      </div>

      {/* Post Job Form */}
      {showPostForm && (
        <form
          id="post"
          onSubmit={handlePostJob}
          className="grid gap-4 rounded-2xl border border-orange-300 bg-[#FFFDF9] p-6 shadow-sm md:grid-cols-3 dark:border-stone-800 dark:bg-stone-900"
        >
          <div className="md:col-span-3 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-stone-900 dark:text-stone-100">{t("msme.postRequirement")}</h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">{t("msme.postFormSubtitle")}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowPostForm(false)}
              className="min-h-[36px] px-2 text-xs font-semibold text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200"
            >
              {t("msme.cancelPost")}
            </button>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="msme-job-title" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("msme.jobTitleLabel")}
            </label>
            <input
              id="msme-job-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          <div>
            <label htmlFor="msme-trade" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("msme.tradeCategoryLabel")}
            </label>
            <select
              id="msme-trade"
              value={requiredTrade}
              onChange={(e) => setRequiredTrade(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            >
              <option>Machine Operator</option>
              <option>Lathe &amp; CNC Operator</option>
              <option>Industrial Electrician</option>
              <option>Arc &amp; MIG Welder</option>
              <option>Powerloom Operator</option>
              <option>Dyeing &amp; Finishing Tech</option>
              <option>Auto-Component Machinist</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="msme-skills" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("msme.requiredSkillsLabel")}
            </label>
            <input
              id="msme-skills"
              type="text"
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          <div>
            <label htmlFor="msme-tier" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("msme.experienceTierLabel")}
            </label>
            <select
              id="msme-tier"
              value={experienceTier}
              onChange={(e) => setExperienceTier(e.target.value as ExperienceTier)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            >
              <option value="Helper">Helper</option>
              <option value="Skilled">Skilled</option>
              <option value="Senior">Senior</option>
              <option value="Master">Master</option>
            </select>
          </div>

          <div>
            <label htmlFor="msme-start" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("msme.startDateLabel")}
            </label>
            <input
              id="msme-start"
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          <div>
            <label htmlFor="msme-end" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("msme.endDateLabel")}
            </label>
            <input
              id="msme-end"
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="msme-workers-count" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                {t("msme.workersCountLabel")}
              </label>
              <input
                id="msme-workers-count"
                type="number"
                min={1}
                max={20}
                value={workersNeeded}
                onChange={(e) => setWorkersNeeded(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-2.5 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
            <div>
              <label htmlFor="msme-wage" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                {t("msme.wagePerDayLabel")}
              </label>
              <input
                id="msme-wage"
                type="number"
                min={300}
                step={10}
                value={dailyWageInr}
                onChange={(e) => setDailyWageInr(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-2.5 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
            <div>
              <label htmlFor="msme-radius" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                {t("msme.radiusKmLabel")}
              </label>
              <input
                id="msme-radius"
                type="number"
                min={2}
                max={15}
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-2.5 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="msme-scope" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("msme.workScopeLabel")}
            </label>
            <textarea
              id="msme-scope"
              rows={2}
              value={scopeEn}
              onChange={(e) => setScopeEn(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
            >
              {t("msme.publishJobBtn")}
            </button>
          </div>
        </form>
      )}

      {/* Main Split: Jobs + Agreements + Billing vs Matching Engine */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4 dark:border-stone-800 dark:bg-stone-900">
            <h2 className="flex items-center gap-2 font-bold text-stone-900 dark:text-stone-100">
              <Users className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
              {t("msme.postedRequirementsHeading")} ({msmeJobs.length})
            </h2>
            <div className="mt-3 space-y-2.5">
              {msmeJobs.length === 0 && (
                <p className="rounded-xl bg-orange-50/70 p-4 text-xs text-stone-600 dark:bg-stone-800/70 dark:text-stone-400">
                  {t("empty.requirementsTitle")}
                </p>
              )}
              {msmeJobs.map((job) => {
                const active = selectedJob?.id === job.id;
                return (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => {
                      setSelectedJobId(job.id);
                      setRadiusFilter(job.radiusKm);
                    }}
                    className={`w-full rounded-xl border p-3.5 text-left transition ${
                      active
                        ? "border-orange-600 bg-orange-50 ring-1 ring-orange-600 dark:border-orange-500 dark:bg-orange-950/40 dark:ring-orange-500"
                        : "border-orange-200/80 bg-white hover:border-orange-400 dark:border-stone-800 dark:bg-stone-800/70 dark:hover:border-orange-600"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-stone-900 dark:text-stone-100">{job.title}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          job.status === "completed"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                            : job.status === "in_progress"
                            ? "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
                            : "bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300"
                        }`}
                      >
                        {job.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-600 dark:text-stone-400">
                      {job.requiredTrade} &bull; {job.durationDays} {t("common.days")} &bull; ₹
                      {job.dailyWageInr}
                      {t("common.perDay")}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
                      <span>
                        <Calendar className="mr-1 inline h-3 w-3" aria-hidden="true" />
                        {job.startDate} &rarr; {job.endDate}
                      </span>
                      <span className="font-semibold text-orange-700 dark:text-orange-400">
                        {t("msme.hiredProgress", {
                          hired: job.workersHired,
                          needed: job.workersNeeded,
                        })}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Digital Work Agreements List */}
          <div id="agreements" className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4 dark:border-stone-800 dark:bg-stone-900">
            <h2 className="flex items-center gap-2 font-bold text-stone-900 dark:text-stone-100">
              <FileSignature className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
              {t("msme.agreementsHeading")} ({msmeAgreements.length})
            </h2>
            <div className="mt-3 space-y-2.5">
              {msmeAgreements.map((agr) => (
                <div
                  key={agr.id}
                  className="rounded-xl border border-orange-200 bg-white p-3 text-xs dark:border-stone-800 dark:bg-stone-800/70"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-stone-800 dark:text-stone-200">{agr.agreementCode}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        agr.status === "completed"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : agr.status === "active"
                          ? "bg-orange-100 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                      }`}
                    >
                      {agr.status.replaceAll("_", " ")}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-stone-900 dark:text-stone-100">{agr.workerName}</p>
                  <p className="text-stone-500 dark:text-stone-400">
                    {agr.durationDays} {t("common.days")} &bull; ₹
                    {agr.totalWageInr.toLocaleString("en-IN")} {t("msme.totalLabel")}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveAgreement(agr)}
                    className="mt-2 min-h-[40px] w-full rounded-lg bg-orange-50 px-3 py-1.5 font-semibold text-orange-900 ring-1 ring-orange-200 hover:bg-orange-100 dark:bg-orange-950/50 dark:text-orange-200 dark:ring-orange-800/60 dark:hover:bg-orange-900/60"
                  >
                    {agr.status === "active"
                      ? t("msme.signOffCompletion")
                      : t("msme.openContract")}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Pay-Per-Successful-Hire Billing Ledger (₹99-₹199) */}
          <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4 dark:border-stone-800 dark:bg-stone-900">
            <h2 className="flex items-center gap-2 font-bold text-stone-900 dark:text-stone-100">
              <Receipt className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
              {t("msme.billingHeading")}
            </h2>
            <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">{t("msme.billingSubheading")}</p>
            <div className="mt-3 space-y-2.5">
              {msmeInvoices.length === 0 ? (
                <p className="rounded-xl bg-orange-50/50 p-3 text-xs text-stone-500 dark:bg-stone-800/50 dark:text-stone-400">
                  {t("empty.invoicesTitle")}
                </p>
              ) : (
                msmeInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-xl border border-orange-200 bg-white p-3 text-xs dark:border-stone-800 dark:bg-stone-800/70"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-stone-800 dark:text-stone-200">{inv.invoiceCode}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          inv.status === "paid"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
                        }`}
                      >
                        {inv.status === "paid" ? t("common.paid") : t("common.pending")}
                      </span>
                    </div>
                    <p className="mt-1 font-semibold text-stone-900 dark:text-stone-100">
                      ₹{inv.amountInr} &bull; {inv.workerName}
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400">{inv.feeTierLabel}</p>
                    {inv.status === "pending" ? (
                      <button
                        type="button"
                        onClick={() => handlePayInvoice(inv)}
                        className="mt-2 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg bg-orange-600 px-3 py-1.5 font-semibold text-white hover:bg-orange-700"
                      >
                        <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                        {t("msme.payViaUpi", { amount: inv.amountInr })}
                      </button>
                    ) : (
                      <p className="mt-1.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                        {t("msme.paidRef", { ref: inv.transactionRef ?? "" })}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div id="matches" className="space-y-4 lg:col-span-8">
          {selectedJob && selectedMsme ? (
            <>
              <div className="flex flex-col gap-3 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4 sm:flex-row sm:items-center sm:justify-between dark:border-stone-800 dark:bg-stone-900">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Search className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
                    <h2 className="font-bold text-stone-900 dark:text-stone-100">
                      {t("msme.matchedWorkersHeading")} ({matches.length})
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-mono text-orange-800 ring-1 ring-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-800/60">
                      <Cpu className="h-3 w-3" aria-hidden="true" />
                      {matchEngineName}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                    {t("msme.filterSummary", {
                      trade: selectedJob.requiredTrade,
                      start: selectedJob.startDate,
                      end: selectedJob.endDate,
                      radius: radiusFilter,
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="radius-slider" className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                    {t("msme.radiusLabel", { radius: radiusFilter })}
                  </label>
                  <input
                    id="radius-slider"
                    type="range"
                    min={2}
                    max={15}
                    value={radiusFilter}
                    onChange={(e) => setRadiusFilter(Number(e.target.value))}
                    className="accent-orange-600"
                  />
                </div>
              </div>

              <ClusterMap
                centerLat={selectedMsme.lat}
                centerLng={selectedMsme.lng}
                msmeName={selectedMsme.name}
                radiusKm={radiusFilter}
                matches={matches}
              />

              {loadingMatches ? (
                <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-8 text-center text-sm text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
                  {t("msme.runningMatcher")}
                </div>
              ) : matches.length === 0 ? (
                <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-8 text-center text-sm text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
                  {t("msme.noMatchesInRadius", { radius: radiusFilter })}
                </div>
              ) : (
                <div className="space-y-3">
                  {matches.map((m) => (
                    <div
                      key={m.workerId}
                      className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 shadow-2xs dark:border-stone-800 dark:bg-stone-900"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">{m.name}</h3>
                            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-orange-800 ring-1 ring-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-800/60">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              {m.experienceTier} ({m.experienceYears} yrs)
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-800/60">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-500" aria-hidden="true" />
                              {m.trustRating} ({m.completedJobsCount})
                            </span>
                          </div>

                          <p className="text-xs text-stone-600 dark:text-stone-400">
                            <MapPin className="mr-1 inline h-3.5 w-3.5 text-orange-700 dark:text-orange-400" aria-hidden="true" />
                            <strong>
                              {m.distanceKm} {t("common.km")}
                            </strong>{" "}
                            &bull; {m.locality} &bull;{" "}
                            <span className="text-stone-500 dark:text-stone-400">{m.verificationSource}</span>
                          </p>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {m.matchedSkills.map((sk) => (
                              <span
                                key={sk}
                                className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-800/60"
                              >
                                {sk}
                              </span>
                            ))}
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                m.availability.fullyAvailable
                                  ? "bg-orange-50 text-orange-800 ring-1 ring-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:ring-orange-800/60"
                                  : "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
                              }`}
                            >
                              {m.availability.fullyAvailable
                                ? t("msme.fullyFreeLabel", {
                                    available: m.availability.availableDays,
                                    total: m.availability.totalDays,
                                  })
                                : t("msme.conflictOnLabel", {
                                    dates: m.availability.conflicts.join(", "),
                                  })}
                            </span>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-2">
                          <div className="text-right">
                            <span className="text-2xl font-extrabold text-orange-700 dark:text-orange-400">
                              {m.matchScore}%
                            </span>
                            <p className="text-[11px] text-stone-500 dark:text-stone-400">
                              {t("msme.matchScoreLabel")} &bull; ₹{m.dailyRateInr}
                              {t("common.perDay")}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <Link
                              href={`/passport/${m.passportCode}`}
                              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-orange-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
                            >
                              <Award className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                              {t("msme.skillPassportBtn")}
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleIssueAgreement(m)}
                              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-orange-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
                            >
                              <FileSignature className="h-3.5 w-3.5" aria-hidden="true" />
                              {t("msme.issueWorkOrder")}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-4 gap-2 border-t border-orange-100 pt-2.5 text-center text-[11px] text-stone-600 dark:border-stone-800 dark:text-stone-400">
                        <div>
                          {t("msme.skillMetric")}: {m.breakdown.skillScore}/40
                        </div>
                        <div>
                          {t("msme.proximityMetric")}: {m.breakdown.proximityScore}/25
                        </div>
                        <div>
                          {t("msme.calendarMetric")}: {m.breakdown.availabilityScore}/25
                        </div>
                        <div>
                          {t("msme.trustMetric")}: {m.breakdown.trustScore}/10
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Recent WhatsApp / SMS Alert Outbox */}
              <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4 dark:border-stone-800 dark:bg-stone-900">
                <h3 className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-stone-100">
                  <MessageSquare className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
                  {t("msme.alertsHeading")}
                </h3>
                <div className="mt-3 space-y-2">
                  {notifications.slice(0, 4).map((n) => (
                    <div
                      key={n.id}
                      className="flex flex-col justify-between gap-1 rounded-xl border border-orange-100 bg-white px-3 py-2 text-xs sm:flex-row sm:items-center dark:border-stone-800 dark:bg-stone-800/70"
                    >
                      <div>
                        <span className="font-bold text-stone-800 dark:text-stone-200">{n.recipientName}</span>{" "}
                        <span className="text-stone-500 dark:text-stone-400">({n.recipientPhone})</span>
                        <p className="text-stone-600 dark:text-stone-400">{n.messageBody}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-orange-800 ring-1 ring-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-800/60">
                        {n.channel.toUpperCase()} &bull;{" "}
                        {n.deliveryMode === "live_api"
                          ? t("msme.liveMode")
                          : t("msme.sandboxMode")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-10 text-center text-sm text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
              {t("msme.selectJobHint")}
            </div>
          )}
        </div>
      </div>

      {activeAgreement && (
        <AgreementModal
          agreement={activeAgreement}
          mode="msme"
          onClose={() => setActiveAgreement(null)}
          onUpdated={loadData}
        />
      )}
    </div>
  );
}
