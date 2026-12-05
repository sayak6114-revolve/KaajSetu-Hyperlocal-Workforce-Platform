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
import { REGIONAL_PACKS, getAllowedLanguagesForCluster } from "@/lib/i18n";
import {
  BillingInvoice,
  ExperienceTier,
  Job,
  LanguageCode,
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
  const [msmes, setMsmes] = useState<MSME[]>([]);
  const [selectedMsmeId, setSelectedMsmeId] = useState<string>("");
  const [lang, setLang] = useState<LanguageCode>("bn");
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

  const allowedLangs = useMemo(
    () => getAllowedLanguagesForCluster(selectedMsme?.clusterId),
    [selectedMsme?.clusterId]
  );

  const activeLang: LanguageCode = allowedLangs.includes(lang) ? lang : allowedLangs[0];
  const pack = REGIONAL_PACKS[activeLang];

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
      const allowed = getAllowedLanguagesForCluster(selectedMsme.clusterId);
      setLang((prev) => (allowed.includes(prev) ? prev : allowed[0]));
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
      setToast(`Job posted! Matching Engine scanning verified workers within ${data.job.radiusKm} km.`);
    }
  }

  async function handleIssueAgreement(worker: MatchedWorker) {
    if (!selectedJob) return;
    const workerClusterAllowed = getAllowedLanguagesForCluster(selectedJob.clusterId);
    const agreementLang = workerClusterAllowed.includes(activeLang)
      ? activeLang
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
      setToast(
        `Bilingual Work Agreement ${data.agreement.agreementCode} dispatched to ${worker.name} via WhatsApp/PWA alert!`
      );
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
      setToast(
        `Facilitation invoice ${data.invoice.invoiceCode} paid (₹${data.invoice.amountInr}, Ref: ${data.invoice.transactionRef}).`
      );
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
        <div className="flex items-center justify-between rounded-xl border border-orange-300 bg-orange-50 px-4 py-3 text-sm font-medium text-orange-950">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-orange-700" />
            {toast}
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs font-bold text-orange-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top MSME Header & Switcher */}
      <div className="flex flex-col gap-4 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-orange-800">
              <Building2 className="h-5 w-5" />
            </span>
            <h1 className="text-xl font-bold text-stone-900">{pack.msmePortalTitle}</h1>
            {selectedMsme?.verified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <BadgeCheck className="h-3.5 w-3.5" />
                Udyam Verified: {selectedMsme.udyamId}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                <ShieldAlert className="h-3.5 w-3.5" />
                Verification Pending
              </span>
            )}
          </div>
          <p className="text-xs text-stone-600">{pack.msmePortalSubtitle}</p>
          {selectedMsme && (
            <p className="text-xs text-stone-500">
              {selectedMsme.address} &bull; GST: {selectedMsme.gstNumber} &bull; Rating:{" "}
              <strong>{selectedMsme.trustRating}/5</strong> ({selectedMsme.totalHires} verified hires)
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* State-restricted bilingual toggle for MSME owner */}
          <div className="flex rounded-xl border border-orange-200 bg-orange-50/70 p-1">
            {allowedLangs.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  activeLang === code
                    ? "bg-orange-600 text-white shadow-2xs"
                    : "text-stone-700 hover:bg-orange-100"
                }`}
              >
                {REGIONAL_PACKS[code].nativeLabel}
              </button>
            ))}
          </div>

          <select
            value={selectedMsmeId}
            onChange={(e) => {
              setSelectedMsmeId(e.target.value);
              setSelectedJobId("");
            }}
            className="rounded-xl border border-orange-200 bg-orange-50/50 px-3 py-2 text-sm font-medium text-stone-800"
          >
            {msmes.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.verified ? "Verified" : "Pending"})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowPostForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-orange-700"
          >
            <Plus className="h-4 w-4" />
            {pack.postRequirementBtn}
          </button>
        </div>
      </div>

      {/* Post Job Form */}
      {showPostForm && (
        <form
          id="post"
          onSubmit={handlePostJob}
          className="grid gap-4 rounded-2xl border border-orange-300 bg-[#FFFDF9] p-6 shadow-sm md:grid-cols-3"
        >
          <div className="md:col-span-3 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-stone-900">Post Short-Term Project / Shift Requirement</h2>
              <p className="text-xs text-stone-500">
                Free posting &bull; ₹99–₹199 facilitation fee only per confirmed hire
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPostForm(false)}
              className="text-xs font-semibold text-stone-500 hover:text-stone-800"
            >
              Cancel
            </button>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-stone-700">Job Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">Trade Category</label>
            <select
              value={requiredTrade}
              onChange={(e) => setRequiredTrade(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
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
            <label className="block text-xs font-semibold text-stone-700">
              Required Skills (comma-separated)
            </label>
            <input
              type="text"
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">Experience Tier</label>
            <select
              value={experienceTier}
              onChange={(e) => setExperienceTier(e.target.value as ExperienceTier)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            >
              <option value="Helper">Helper</option>
              <option value="Skilled">Skilled</option>
              <option value="Senior">Senior</option>
              <option value="Master">Master</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">Start Date</label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">End Date</label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">Workers</label>
              <input
                type="number"
                min={1}
                max={20}
                value={workersNeeded}
                onChange={(e) => setWorkersNeeded(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">Wage ₹/day</label>
              <input
                type="number"
                min={300}
                step={10}
                value={dailyWageInr}
                onChange={(e) => setDailyWageInr(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">Radius km</label>
              <input
                type="number"
                min={2}
                max={15}
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-2.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-stone-700">
              Work Scope &amp; Safety Terms
            </label>
            <textarea
              rows={2}
              value={scopeEn}
              onChange={(e) => setScopeEn(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
            >
              Publish Job &amp; Run Hyperlocal Match
            </button>
          </div>
        </form>
      )}

      {/* Main Split: Jobs + Agreements + Billing vs Matching Engine */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4">
            <h2 className="flex items-center gap-2 font-bold text-stone-900">
              <Users className="h-4 w-4 text-orange-700" />
              Posted Requirements ({msmeJobs.length})
            </h2>
            <div className="mt-3 space-y-2.5">
              {msmeJobs.length === 0 && (
                <p className="rounded-xl bg-orange-50/70 p-4 text-xs text-stone-600">
                  No requirements posted yet for this MSME. Click &ldquo;Post Requirement&rdquo; to
                  create one.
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
                        ? "border-orange-600 bg-orange-50 ring-1 ring-orange-600"
                        : "border-orange-200/80 bg-white hover:border-orange-400"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-stone-900">{job.title}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          job.status === "completed"
                            ? "bg-emerald-100 text-emerald-800"
                            : job.status === "in_progress"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-orange-100 text-orange-800"
                        }`}
                      >
                        {job.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-600">
                      {job.requiredTrade} &bull; {job.durationDays} {pack.daysLabel} &bull; ₹
                      {job.dailyWageInr}/day
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-stone-500">
                      <span>
                        <Calendar className="mr-1 inline h-3 w-3" />
                        {job.startDate} &rarr; {job.endDate}
                      </span>
                      <span className="font-semibold text-orange-700">
                        Hired {job.workersHired}/{job.workersNeeded}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Digital Work Agreements List */}
          <div id="agreements" className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4">
            <h2 className="flex items-center gap-2 font-bold text-stone-900">
              <FileSignature className="h-4 w-4 text-orange-700" />
              {pack.agreementsHeading} ({msmeAgreements.length})
            </h2>
            <div className="mt-3 space-y-2.5">
              {msmeAgreements.map((agr) => (
                <div
                  key={agr.id}
                  className="rounded-xl border border-orange-200 bg-white p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-stone-800">{agr.agreementCode}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        agr.status === "completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : agr.status === "active"
                          ? "bg-orange-100 text-orange-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {agr.status.replaceAll("_", " ")}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-stone-900">{agr.workerName}</p>
                  <p className="text-stone-500">
                    {agr.durationDays} {pack.daysLabel} &bull; ₹
                    {agr.totalWageInr.toLocaleString("en-IN")} total
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveAgreement(agr)}
                    className="mt-2 w-full rounded-lg bg-orange-50 px-3 py-1.5 font-semibold text-orange-900 ring-1 ring-orange-200 hover:bg-orange-100"
                  >
                    {agr.status === "active"
                      ? "Sign Off Completion & Endorse"
                      : "Open Bilingual Contract"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Pay-Per-Successful-Hire Billing Ledger (₹99-₹199) */}
          <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4">
            <h2 className="flex items-center gap-2 font-bold text-stone-900">
              <Receipt className="h-4 w-4 text-orange-700" />
              Facilitation Billing (₹99–₹199/Hire)
            </h2>
            <p className="mt-0.5 text-[11px] text-stone-500">
              ₹0 job posting fee &bull; Charged only after confirmed placement
            </p>
            <div className="mt-3 space-y-2.5">
              {msmeInvoices.length === 0 ? (
                <p className="rounded-xl bg-orange-50/50 p-3 text-xs text-stone-500">
                  No facilitation invoices yet.
                </p>
              ) : (
                msmeInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-xl border border-orange-200 bg-white p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-stone-800">{inv.invoiceCode}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          inv.status === "paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>
                    <p className="mt-1 font-semibold text-stone-900">
                      ₹{inv.amountInr} &bull; {inv.workerName}
                    </p>
                    <p className="text-[11px] text-stone-500">{inv.feeTierLabel}</p>
                    {inv.status === "pending" ? (
                      <button
                        type="button"
                        onClick={() => handlePayInvoice(inv)}
                        className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-orange-600 px-3 py-1.5 font-semibold text-white hover:bg-orange-700"
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        Pay ₹{inv.amountInr} via UPI / Razorpay
                      </button>
                    ) : (
                      <p className="mt-1.5 font-mono text-[10px] text-emerald-700">
                        Paid &bull; {inv.transactionRef}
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
              <div className="flex flex-col gap-3 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Search className="h-4 w-4 text-orange-700" />
                    <h2 className="font-bold text-stone-900">
                      {pack.matchedWorkersHeading} ({matches.length})
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-mono text-orange-800 ring-1 ring-orange-200">
                      <Cpu className="h-3 w-3" />
                      {matchEngineName}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-stone-500">
                    Filtered by trade competency ({selectedJob.requiredTrade}), calendar slots (
                    {selectedJob.startDate} to {selectedJob.endDate}), and {radiusFilter} km radius
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-stone-700">
                    Radius: {radiusFilter} km
                  </label>
                  <input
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
                <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-8 text-center text-sm text-stone-500">
                  Running hyperlocal multi-factor matching...
                </div>
              ) : matches.length === 0 ? (
                <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-8 text-center text-sm text-stone-500">
                  No verified workers matched within {radiusFilter} km. Try expanding the commute
                  radius up to 15 km.
                </div>
              ) : (
                <div className="space-y-3">
                  {matches.map((m) => (
                    <div
                      key={m.workerId}
                      className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 shadow-2xs"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-stone-900">{m.name}</h3>
                            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-orange-800 ring-1 ring-orange-200">
                              <CheckCircle2 className="h-3 w-3" />
                              {m.experienceTier} ({m.experienceYears} yrs)
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-200">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                              {m.trustRating} ({m.completedJobsCount} jobs)
                            </span>
                          </div>

                          <p className="text-xs text-stone-600">
                            <MapPin className="mr-1 inline h-3.5 w-3.5 text-orange-700" />
                            <strong>{m.distanceKm} km</strong> away &bull; {m.locality} &bull;{" "}
                            <span className="text-stone-500">{m.verificationSource}</span>
                          </p>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {m.matchedSkills.map((sk) => (
                              <span
                                key={sk}
                                className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-200"
                              >
                                {sk}
                              </span>
                            ))}
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                m.availability.fullyAvailable
                                  ? "bg-orange-50 text-orange-800 ring-1 ring-orange-200"
                                  : "bg-amber-100 text-amber-900"
                              }`}
                            >
                              {m.availability.fullyAvailable
                                ? `100% Free (${m.availability.availableDays}/${m.availability.totalDays} days)`
                                : `Conflict on ${m.availability.conflicts.join(", ")}`}
                            </span>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-2">
                          <div className="text-right">
                            <span className="text-2xl font-extrabold text-orange-700">
                              {m.matchScore}%
                            </span>
                            <p className="text-[11px] text-stone-500">
                              Match Score &bull; ₹{m.dailyRateInr}/day
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <Link
                              href={`/passport/${m.passportCode}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-orange-50"
                            >
                              <Award className="h-3.5 w-3.5 text-amber-600" />
                              Skill Passport
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleIssueAgreement(m)}
                              className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
                            >
                              <FileSignature className="h-3.5 w-3.5" />
                              {pack.issueWorkOrderBtn}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-4 gap-2 border-t border-orange-100 pt-2.5 text-center text-[11px] text-stone-600">
                        <div>Skill: {m.breakdown.skillScore}/40</div>
                        <div>Proximity: {m.breakdown.proximityScore}/25</div>
                        <div>Calendar: {m.breakdown.availabilityScore}/25</div>
                        <div>Trust: {m.breakdown.trustScore}/10</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Recent WhatsApp / SMS Alert Outbox */}
              <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-stone-900">
                  <MessageSquare className="h-4 w-4 text-orange-700" />
                  WhatsApp / SMS Alert Dispatch Outbox
                </h3>
                <div className="mt-3 space-y-2">
                  {notifications.slice(0, 4).map((n) => (
                    <div
                      key={n.id}
                      className="flex flex-col justify-between gap-1 rounded-xl border border-orange-100 bg-white px-3 py-2 text-xs sm:flex-row sm:items-center"
                    >
                      <div>
                        <span className="font-bold text-stone-800">{n.recipientName}</span>{" "}
                        <span className="text-stone-500">({n.recipientPhone})</span>
                        <p className="text-stone-600">{n.messageBody}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-orange-800 ring-1 ring-orange-200">
                        {n.channel.toUpperCase()} &bull;{" "}
                        {n.deliveryMode === "live_api" ? "Live" : "Sandbox"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-10 text-center text-sm text-stone-500">
              Select or post a job requirement on the left to run the hyperlocal matching engine.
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
