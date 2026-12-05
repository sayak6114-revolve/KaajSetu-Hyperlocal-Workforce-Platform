"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  BellRing,
  CalendarDays,
  CheckCircle2,
  CloudOff,
  FileText,
  MapPin,
  RefreshCw,
  Smartphone,
  Volume2,
  Wifi,
} from "lucide-react";
import { AgreementModal } from "@/components/AgreementModal";
import { haversineKm } from "@/lib/geo";
import { REGIONAL_PACKS, getAllowedLanguagesForCluster } from "@/lib/i18n";
import {
  OfflineAction,
  enqueueOfflineAction,
  flushOfflineQueue,
  readOfflineQueue,
} from "@/lib/offline-queue";
import { DialectVariant, Job, LanguageCode, WorkAgreement, Worker } from "@/lib/types";
import { buildDialectJobVoiceScript, playAudioPromptChime } from "@/lib/voice";

function getNext14Days(): string[] {
  const arr: string[] = [];
  const d = new Date();
  for (let i = 0; i < 14; i += 1) {
    const next = new Date(d.getTime());
    next.setUTCDate(next.getUTCDate() + i);
    arr.push(next.toISOString().slice(0, 10));
  }
  return arr;
}

export default function WorkerPwaPage() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>("");
  const [lang, setLang] = useState<LanguageCode>("bn");
  const [dialect, setDialect] = useState<DialectVariant>("standard");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [agreements, setAgreements] = useState<WorkAgreement[]>([]);
  const [activeAgreement, setActiveAgreement] = useState<WorkAgreement | null>(null);
  const [offlineSim, setOfflineSim] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<OfflineAction[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const calendarDays = useMemo(() => getNext14Days(), []);

  const selectedWorker = useMemo(
    () => workers.find((w) => w.id === selectedWorkerId) ?? workers[0],
    [workers, selectedWorkerId]
  );

  // Enforce state-specific languages:
  // West Bengal -> Bengali & English; Bihar / Jharkhand -> Hindi & English
  const allowedLangs = useMemo(
    () => getAllowedLanguagesForCluster(selectedWorker?.clusterId),
    [selectedWorker?.clusterId]
  );

  const activeLang: LanguageCode = allowedLangs.includes(lang) ? lang : allowedLangs[0];
  const pack = REGIONAL_PACKS[activeLang];

  const loadData = useCallback(async () => {
    const [wRes, jRes, aRes] = await Promise.all([
      fetch("/api/workers"),
      fetch("/api/jobs"),
      fetch("/api/agreements"),
    ]);
    const wData = await wRes.json();
    const jData = await jRes.json();
    const aData = await aRes.json();

    const loadedWorkers: Worker[] = wData.workers || [];
    setWorkers(loadedWorkers);
    setJobs(jData.jobs || []);
    setAgreements(aData.agreements || []);
    setOfflineQueue(readOfflineQueue());

    setSelectedWorkerId((prev) => {
      if (prev) return prev;
      const first = loadedWorkers[0];
      if (first) {
        const allowed = getAllowedLanguagesForCluster(first.clusterId);
        setLang(allowed.includes(first.preferredLanguage) ? first.preferredLanguage : allowed[0]);
      }
      return first?.id || "";
    });
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!selectedWorker) return;
    if (selectedWorker.clusterId === "bhagalpur-silk") {
      setDialect((prev) => (prev === "nagpuri_santali" ? "standard" : prev));
    } else if (selectedWorker.clusterId === "adityapur-auto") {
      setDialect((prev) => (prev === "maithili_bhojpuri" ? "standard" : prev));
    } else {
      setDialect("standard");
    }
  }, [selectedWorker]);

  const handleSyncOfflineQueue = useCallback(async () => {
    const { synced, remaining } = await flushOfflineQueue();
    setOfflineQueue(remaining);
    if (synced > 0) {
      await loadData();
      setToast(`Synced ${synced} queued offline action(s) to KaajSetu server!`);
    }
  }, [loadData]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onOnline = () => {
      setOfflineSim(false);
      handleSyncOfflineQueue();
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [handleSyncOfflineQueue]);

  const nearbyOpenJobs = useMemo(() => {
    if (!selectedWorker) return [];
    return jobs
      .filter((j) => j.status === "open" || j.status === "matched")
      .map((j) => {
        const dist =
          j.msmeLat !== undefined && j.msmeLng !== undefined
            ? Math.round(haversineKm(selectedWorker.lat, selectedWorker.lng, j.msmeLat, j.msmeLng) * 10) / 10
            : 3.5;
        return { job: j, distanceKm: dist };
      })
      .filter(({ job, distanceKm }) => distanceKm <= job.radiusKm || job.clusterId === selectedWorker.clusterId)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [jobs, selectedWorker]);

  const workerAgreements = useMemo(
    () => agreements.filter((a) => !selectedWorker || a.workerId === selectedWorker.id),
    [agreements, selectedWorker]
  );

  function speakJob(job: Job, distanceKm: number) {
    if (typeof window === "undefined") return;
    playAudioPromptChime();
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const message = buildDialectJobVoiceScript({
      lang: activeLang,
      dialect,
      title: job.title,
      msmeName: job.msmeName || "Verified MSME",
      dailyWageInr: job.dailyWageInr,
      durationDays: job.durationDays,
      distanceKm,
    });
    const utter = new SpeechSynthesisUtterance(message);
    utter.lang = pack.speechLocale;
    window.speechSynthesis.speak(utter);
  }

  async function handleOneTapAccept(job: Job) {
    if (!selectedWorker) return;
    const payload = {
      jobId: job.id,
      workerId: selectedWorker.id,
      language: activeLang,
      autoSignWorker: true,
    };

    if (offlineSim || (typeof navigator !== "undefined" && !navigator.onLine)) {
      const next = enqueueOfflineAction({
        endpoint: "/api/agreements",
        method: "POST",
        payload,
        label: `Accept job: ${job.title}`,
      });
      setOfflineQueue(next);
      setToast("Offline mode: One-Tap Accept saved locally and will auto-sync when online.");
      return;
    }

    const res = await fetch("/api/agreements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok && data.agreement) {
      await loadData();
      setActiveAgreement(data.agreement);
      setToast(
        `Accepted! Work Order ${data.agreement.agreementCode} activated & calendar dates reserved.`
      );
    }
  }

  async function handleToggleDate(dateIso: string) {
    if (!selectedWorker) return;
    const isCurrentlyBusy = selectedWorker.unavailableDates.includes(dateIso);
    const payload = {
      id: selectedWorker.id,
      action: "toggle_availability",
      date: dateIso,
      isAvailable: isCurrentlyBusy,
    };

    if (offlineSim || (typeof navigator !== "undefined" && !navigator.onLine)) {
      const next = enqueueOfflineAction({
        endpoint: "/api/workers",
        method: "PATCH",
        payload,
        label: `Calendar ${dateIso} -> ${isCurrentlyBusy ? "Free" : "Busy"}`,
      });
      setOfflineQueue(next);
      setToast(`Offline mode: Availability update for ${dateIso} queued locally.`);
      return;
    }

    const res = await fetch("/api/workers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await loadData();
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            OK
          </button>
        </div>
      )}

      {/* Mobile PWA Header + State-Specific Regional Language Switcher */}
      <div className="rounded-3xl bg-gradient-to-br from-[#9A3412] via-[#C2410C] to-[#EA580C] p-5 text-white shadow-md sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-200">
              <Smartphone className="h-4 w-4" />
              Offline-Tolerant PWA &bull; {pack.whatsappAlertPreview}
              <button
                type="button"
                onClick={() => {
                  const next = !offlineSim;
                  setOfflineSim(next);
                  if (!next) handleSyncOfflineQueue();
                }}
                className="ml-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white ring-1 ring-white/25 hover:bg-white/25"
              >
                {offlineSim ? <CloudOff className="h-3 w-3" /> : <Wifi className="h-3 w-3" />}
                {offlineSim ? "Offline Demo ON" : "Online"}
              </button>
            </div>
            <h1 className="mt-1 text-2xl font-extrabold">{pack.workerPortalTitle}</h1>
            <p className="text-xs text-orange-50 sm:text-sm">{pack.workerSubtitle}</p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <div className="flex flex-wrap gap-1.5">
              {allowedLangs.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    activeLang === code
                      ? "bg-[#FFFDF9] text-orange-800 shadow"
                      : "bg-white/15 text-white hover:bg-white/25"
                  }`}
                >
                  {REGIONAL_PACKS[code].nativeLabel}
                </button>
              ))}
            </div>

            {/* Sub-regional voice dialect option for Bihar / Jharkhand Hindi */}
            {selectedWorker?.clusterId === "bhagalpur-silk" && activeLang === "hi" && (
              <select
                value={dialect}
                onChange={(e) => setDialect(e.target.value as DialectVariant)}
                className="rounded-lg bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white"
              >
                <option value="standard" className="text-stone-900">
                  Voice: Standard Hindi
                </option>
                <option value="maithili_bhojpuri" className="text-stone-900">
                  Voice: Maithili / Bhojpuri Dialect
                </option>
              </select>
            )}
            {selectedWorker?.clusterId === "adityapur-auto" && activeLang === "hi" && (
              <select
                value={dialect}
                onChange={(e) => setDialect(e.target.value as DialectVariant)}
                className="rounded-lg bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white"
              >
                <option value="standard" className="text-stone-900">
                  Voice: Standard Hindi
                </option>
                <option value="nagpuri_santali" className="text-stone-900">
                  Voice: Nagpuri / Santali Greeting
                </option>
              </select>
            )}
          </div>
        </div>

        {/* Worker Profile Switcher */}
        {selectedWorker && (
          <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-[#FFFDF9]/15 p-4 ring-1 ring-white/20 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-amber-200">
                Active Worker Profile ({selectedWorker.passportCode})
              </p>
              <p className="text-base font-bold">
                {selectedWorker.name} &bull; {selectedWorker.primaryTrade}
              </p>
              <p className="text-xs text-orange-100">
                {selectedWorker.locality} &bull; Rating {selectedWorker.trustRating}/5 &bull;{" "}
                {selectedWorker.completedJobsCount} completed jobs
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedWorkerId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedWorkerId(id);
                  const w = workers.find((item) => item.id === id);
                  if (w) {
                    const allowed = getAllowedLanguagesForCluster(w.clusterId);
                    setLang(allowed.includes(w.preferredLanguage) ? w.preferredLanguage : allowed[0]);
                  }
                }}
                className="rounded-xl bg-[#FFFDF9] px-3 py-2 text-xs font-semibold text-stone-900"
              >
                {workers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.primaryTrade})
                  </option>
                ))}
              </select>
              <Link
                href={`/passport/${selectedWorker.passportCode}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-300 px-3.5 py-2 text-xs font-bold text-stone-950 hover:bg-amber-200"
              >
                <Award className="h-4 w-4" />
                {pack.viewPassport}
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Offline Queue Banner */}
      {offlineQueue.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs">
          <div>
            <p className="font-bold text-amber-950">
              Offline Sync Queue ({offlineQueue.length} pending action
              {offlineQueue.length > 1 ? "s" : ""})
            </p>
            <p className="text-amber-800">
              {offlineQueue.map((q) => q.label).join(" • ")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOfflineSim(false);
              handleSyncOfflineQueue();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 font-bold text-white hover:bg-orange-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync Now
          </button>
        </div>
      )}

      {/* Nearby Hyperlocal Jobs + Voice Guide + One-Tap Accept */}
      <section id="jobs" className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
          <BellRing className="h-5 w-5 text-orange-600" />
          {pack.nearbyJobsHeading} ({nearbyOpenJobs.length})
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {nearbyOpenJobs.map(({ job, distanceKm }) => {
            const alreadyAgreed = workerAgreements.some((a) => a.jobId === job.id);
            return (
              <div
                key={job.id}
                className="flex flex-col justify-between rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 shadow-2xs"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                      {pack.instantAlertBadge}
                    </span>
                    <span className="text-xs font-bold text-orange-700">
                      <MapPin className="mr-0.5 inline h-3.5 w-3.5" />
                      {distanceKm} {pack.kmAwayLabel}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-stone-900">{job.title}</h3>
                  <p className="text-xs font-medium text-stone-600">
                    {job.msmeName} &bull;{" "}
                    <span className="text-emerald-700">{pack.verifiedMsmeBadge}</span>
                  </p>

                  <p className="rounded-xl bg-orange-50/70 p-3 text-xs leading-relaxed text-stone-700">
                    {activeLang === "en" ? job.scopeEn : job.scopeLocal}
                  </p>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-orange-50 p-2 ring-1 ring-orange-100">
                      <p className="text-stone-500">{pack.dailyWageLabel}</p>
                      <p className="font-bold text-orange-800">₹{job.dailyWageInr}</p>
                    </div>
                    <div className="rounded-lg bg-white p-2 ring-1 ring-orange-100">
                      <p className="text-stone-500">Duration</p>
                      <p className="font-bold text-stone-900">
                        {job.durationDays} {pack.daysLabel}
                      </p>
                    </div>
                    <div className="rounded-lg bg-amber-50 p-2 ring-1 ring-amber-200">
                      <p className="text-stone-500">Total</p>
                      <p className="font-bold text-amber-900">
                        ₹{(job.dailyWageInr * job.durationDays).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-orange-100 pt-3">
                  <button
                    type="button"
                    onClick={() => speakJob(job, distanceKm)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    <Volume2 className="h-4 w-4" />
                    {pack.listenPrompt}
                  </button>

                  {alreadyAgreed ? (
                    <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" />
                      Contract Issued
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOneTapAccept(job)}
                      className="flex-1 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-orange-700"
                    >
                      {pack.oneTapAccept}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Real-Time Availability Calendar */}
      {selectedWorker && (
        <section className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
                <CalendarDays className="h-5 w-5 text-orange-700" />
                {pack.availabilityHeading}
              </h2>
              <p className="text-xs text-stone-600">{pack.availabilityHint}</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="flex items-center gap-1 text-emerald-700">
                <span className="h-3 w-3 rounded bg-emerald-500" /> {pack.freeLabel}
              </span>
              <span className="flex items-center gap-1 text-rose-700">
                <span className="h-3 w-3 rounded bg-rose-500" /> {pack.busyLabel}
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-7">
            {calendarDays.map((dateIso) => {
              const isBusy = selectedWorker.unavailableDates.includes(dateIso);
              const label = new Date(`${dateIso}T00:00:00Z`).toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
              });
              return (
                <button
                  key={dateIso}
                  type="button"
                  onClick={() => handleToggleDate(dateIso)}
                  className={`rounded-xl border p-2.5 text-center transition ${
                    isBusy
                      ? "border-rose-300 bg-rose-50 text-rose-900"
                      : "border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                  }`}
                >
                  <p className="text-[11px] font-semibold">{label}</p>
                  <p className="mt-1 text-xs font-bold">
                    {isBusy ? pack.busyLabel : pack.freeLabel}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Worker Digital Work Agreements */}
      <section id="agreements" className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
          <FileText className="h-5 w-5 text-orange-700" />
          {pack.agreementsHeading} ({workerAgreements.length})
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {workerAgreements.map((agr) => (
            <div key={agr.id} className="rounded-xl border border-orange-200 bg-white p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-stone-700">{agr.agreementCode}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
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
              <p className="mt-2 font-bold text-stone-900">{agr.msmeName}</p>
              <p className="text-xs text-stone-600">
                {agr.jobTitle} &bull; {agr.durationDays} {pack.daysLabel} &bull; ₹
                {agr.totalWageInr.toLocaleString("en-IN")}
              </p>
              <button
                type="button"
                onClick={() => setActiveAgreement(agr)}
                className="mt-3 w-full rounded-lg bg-orange-600 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-700"
              >
                {agr.status === "pending_worker_otp"
                  ? pack.acceptWithOtp
                  : agr.status === "active"
                  ? pack.rateEmployer
                  : pack.agreementTermsTitle}
              </button>
            </div>
          ))}
        </div>
      </section>

      {activeAgreement && (
        <AgreementModal
          agreement={activeAgreement}
          mode="worker"
          onClose={() => setActiveAgreement(null)}
          onUpdated={loadData}
        />
      )}
    </div>
  );
}
