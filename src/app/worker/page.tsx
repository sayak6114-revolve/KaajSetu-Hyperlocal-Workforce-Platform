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
import { useLanguage } from "@/components/LanguageProvider";
import { haversineKm } from "@/lib/geo";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import {
  OfflineAction,
  enqueueOfflineAction,
  flushOfflineQueue,
  readOfflineQueue,
} from "@/lib/offline-queue";
import { DialectVariant, Job, WorkAgreement, Worker } from "@/lib/types";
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
  const { lang, t } = useLanguage();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>("");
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

    setSelectedWorkerId((prev) => prev || loadedWorkers[0]?.id || "");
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
      setToast(`${t("worker.syncNow")} ✓ (${synced})`);
    }
  }, [loadData, t]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onOnline = () => {
      if (!offlineSim) {
        handleSyncOfflineQueue();
      }
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [offlineSim, handleSyncOfflineQueue]);

  const nearbyOpenJobs = useMemo(() => {
    if (!selectedWorker) return [];
    return jobs
      .filter((j) => j.status === "open" || j.status === "matched")
      .map((j) => {
        const dist =
          j.msmeLat && j.msmeLng
            ? haversineKm(selectedWorker.lat, selectedWorker.lng, j.msmeLat, j.msmeLng)
            : 4.5;
        return { job: j, distanceKm: Math.round(dist * 10) / 10 };
      })
      .filter((item) => item.distanceKm <= 25)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [jobs, selectedWorker]);

  const workerAgreements = useMemo(
    () => (selectedWorker ? agreements.filter((a) => a.workerId === selectedWorker.id) : []),
    [agreements, selectedWorker]
  );

  function speakJob(job: Job, distanceKm: number) {
    playAudioPromptChime();
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const text = buildDialectJobVoiceScript({
      lang,
      dialect,
      title: job.title,
      msmeName: job.msmeName ?? "MSME",
      dailyWageInr: job.dailyWageInr,
      durationDays: job.durationDays,
      distanceKm,
    });
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = LANGUAGE_LABELS[lang].speechLocale;
    window.speechSynthesis.speak(utter);
  }

  async function handleOneTapAccept(job: Job) {
    if (!selectedWorker) return;
    const payload = {
      jobId: job.id,
      workerId: selectedWorker.id,
      language: lang,
      autoSignWorker: true,
    };

    if (offlineSim || (typeof navigator !== "undefined" && !navigator.onLine)) {
      const next = enqueueOfflineAction({
        endpoint: "/api/agreements",
        method: "POST",
        payload,
        label: job.title,
      });
      setOfflineQueue(next);
      setToast(`${t("worker.offlineQueueTitle", { count: next.length })}`);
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
      setToast(`${data.agreement.agreementCode} — ${t("worker.contractIssued")}`);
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
        label: dateIso,
      });
      setOfflineQueue(next);
      setToast(`${t("worker.offlineQueueTitle", { count: next.length })}`);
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
            {t("common.ok")}
          </button>
        </div>
      )}

      {/* Mobile PWA Header */}
      <div className="rounded-3xl bg-gradient-to-br from-[#9A3412] via-[#C2410C] to-[#EA580C] p-5 text-white shadow-md sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-200">
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              {t("worker.offlineBadge")}
              <button
                type="button"
                onClick={() => {
                  const next = !offlineSim;
                  setOfflineSim(next);
                  if (!next) handleSyncOfflineQueue();
                }}
                className="ml-1 inline-flex min-h-[36px] items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white ring-1 ring-white/25 hover:bg-white/25"
              >
                {offlineSim ? (
                  <CloudOff className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Wifi className="h-3 w-3" aria-hidden="true" />
                )}
                {offlineSim ? t("worker.offlineOn") : t("worker.online")}
              </button>
            </div>
            <h1 className="mt-1 text-2xl font-extrabold">{t("worker.portalTitle")}</h1>
            <p className="text-xs text-orange-50 sm:text-sm">{t("worker.portalSubtitle")}</p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            {selectedWorker?.clusterId === "bhagalpur-silk" && lang === "hi" && (
              <select
                aria-label={t("worker.dialectStandard")}
                value={dialect}
                onChange={(e) => setDialect(e.target.value as DialectVariant)}
                className="min-h-[40px] rounded-lg bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white"
              >
                <option value="standard" className="text-stone-900">
                  {t("worker.dialectStandard")}
                </option>
                <option value="maithili_bhojpuri" className="text-stone-900">
                  {t("worker.dialectMaithili")}
                </option>
              </select>
            )}
            {selectedWorker?.clusterId === "adityapur-auto" && lang === "hi" && (
              <select
                aria-label={t("worker.dialectStandard")}
                value={dialect}
                onChange={(e) => setDialect(e.target.value as DialectVariant)}
                className="min-h-[40px] rounded-lg bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white"
              >
                <option value="standard" className="text-stone-900">
                  {t("worker.dialectStandard")}
                </option>
                <option value="nagpuri_santali" className="text-stone-900">
                  {t("worker.dialectNagpuri")}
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
                {t("worker.activeProfile", { code: selectedWorker.passportCode })}
              </p>
              <p className="text-base font-bold">
                {selectedWorker.name} &bull; {selectedWorker.primaryTrade}
              </p>
              <p className="text-xs text-orange-100">
                {selectedWorker.locality} &bull;{" "}
                {t("worker.ratingLabel", { rating: selectedWorker.trustRating })} &bull;{" "}
                {t("worker.completedJobsLabel", { count: selectedWorker.completedJobsCount })}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={t("auth.roleWorker")}
                value={selectedWorkerId}
                onChange={(e) => setSelectedWorkerId(e.target.value)}
                className="min-h-[44px] rounded-xl bg-[#FFFDF9] px-3 py-2 text-xs font-semibold text-stone-900 dark:bg-stone-900 dark:text-stone-100"
              >
                {workers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.primaryTrade})
                  </option>
                ))}
              </select>
              <Link
                href={`/passport/${selectedWorker.passportCode}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-300 px-3.5 py-2 text-xs font-bold text-stone-950 hover:bg-amber-200"
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                {t("worker.openPassport")}
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Offline Queue Banner */}
      {offlineQueue.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs dark:border-amber-800/60 dark:bg-amber-950/40">
          <div>
            <p className="font-bold text-amber-950 dark:text-amber-200">
              {t("worker.offlineQueueTitle", { count: offlineQueue.length })}
            </p>
            <p className="text-amber-800 dark:text-amber-300">{offlineQueue.map((q) => q.label).join(" • ")}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOfflineSim(false);
              handleSyncOfflineQueue();
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 font-bold text-white hover:bg-orange-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {t("worker.syncNow")}
          </button>
        </div>
      )}

      {/* Nearby Hyperlocal Jobs + Voice Guide + One-Tap Accept */}
      <section id="jobs" className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900 dark:text-stone-100">
          <BellRing className="h-5 w-5 text-orange-600 dark:text-orange-400" aria-hidden="true" />
          {t("worker.nearbyJobsHeading")} ({nearbyOpenJobs.length})
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {nearbyOpenJobs.map(({ job, distanceKm }) => {
            const alreadyAgreed = workerAgreements.some((a) => a.jobId === job.id);
            return (
              <div
                key={job.id}
                className="flex flex-col justify-between rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 shadow-2xs dark:border-stone-800 dark:bg-stone-900"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                      {t("worker.instantAlert")}
                    </span>
                    <span className="text-xs font-bold text-orange-700 dark:text-orange-400">
                      <MapPin className="mr-0.5 inline h-3.5 w-3.5" aria-hidden="true" />
                      {distanceKm} {t("common.kmAway")}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">{job.title}</h3>
                  <p className="text-xs font-medium text-stone-600 dark:text-stone-400">
                    {job.msmeName} &bull;{" "}
                    <span className="text-emerald-700 dark:text-emerald-400">{t("worker.verifiedMsme")}</span>
                  </p>

                  <p className="rounded-xl bg-orange-50/70 p-3 text-xs leading-relaxed text-stone-700 dark:bg-stone-800/70 dark:text-stone-300">
                    {lang === "en" ? job.scopeEn : job.scopeLocal}
                  </p>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-orange-50 p-2 ring-1 ring-orange-100 dark:bg-stone-800 dark:ring-stone-700">
                      <p className="text-stone-500 dark:text-stone-400">{t("agreement.dailyWageLabel")}</p>
                      <p className="font-bold text-orange-800 dark:text-orange-400">₹{job.dailyWageInr}</p>
                    </div>
                    <div className="rounded-lg bg-white p-2 ring-1 ring-orange-100 dark:bg-stone-800 dark:ring-stone-700">
                      <p className="text-stone-500 dark:text-stone-400">{t("worker.durationLabel")}</p>
                      <p className="font-bold text-stone-900 dark:text-stone-100">
                        {job.durationDays} {t("common.days")}
                      </p>
                    </div>
                    <div className="rounded-lg bg-amber-50 p-2 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:ring-amber-800/60">
                      <p className="text-stone-500 dark:text-stone-400">{t("worker.totalLabel")}</p>
                      <p className="font-bold text-amber-900 dark:text-amber-300">
                        ₹{(job.dailyWageInr * job.durationDays).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-orange-100 pt-3 dark:border-stone-800">
                  <button
                    type="button"
                    onClick={() => speakJob(job, distanceKm)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/50"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    {t("worker.listenGuide")}
                  </button>

                  {alreadyAgreed ? (
                    <span className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      {t("worker.contractIssued")}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOneTapAccept(job)}
                      className="min-h-[44px] flex-1 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-orange-700"
                    >
                      {t("worker.oneTapAccept")}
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
        <section id="availability" className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 dark:border-stone-800 dark:bg-stone-900">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900 dark:text-stone-100">
                <CalendarDays className="h-5 w-5 text-orange-700 dark:text-orange-400" aria-hidden="true" />
                {t("worker.availabilityHeading")}
              </h2>
              <p className="text-xs text-stone-600 dark:text-stone-400">{t("worker.availabilityHint")}</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                <span className="h-3 w-3 rounded bg-emerald-500" /> {t("worker.freeSlot")}
              </span>
              <span className="flex items-center gap-1 text-rose-700 dark:text-rose-400">
                <span className="h-3 w-3 rounded bg-rose-500" /> {t("worker.busySlot")}
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-7">
            {calendarDays.map((dateIso) => {
              const isBusy = selectedWorker.unavailableDates.includes(dateIso);
              const locale = lang === "bn" ? "bn-IN" : lang === "hi" ? "hi-IN" : "en-IN";
              const label = new Date(`${dateIso}T00:00:00Z`).toLocaleDateString(locale, {
                weekday: "short",
                day: "numeric",
                month: "short",
              });
              return (
                <button
                  key={dateIso}
                  type="button"
                  onClick={() => handleToggleDate(dateIso)}
                  aria-pressed={isBusy}
                  className={`min-h-[44px] rounded-xl border p-2.5 text-center transition ${
                    isBusy
                      ? "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"
                      : "border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
                  }`}
                >
                  <p className="text-[11px] font-semibold">{label}</p>
                  <p className="mt-1 text-xs font-bold">
                    {isBusy ? t("worker.busySlot") : t("worker.freeSlot")}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Worker Digital Work Agreements */}
      <section id="agreements" className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 dark:border-stone-800 dark:bg-stone-900">
        <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900 dark:text-stone-100">
          <FileText className="h-5 w-5 text-orange-700 dark:text-orange-400" aria-hidden="true" />
          {t("worker.agreementsHeading")} ({workerAgreements.length})
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {workerAgreements.map((agr) => (
            <div key={agr.id} className="rounded-xl border border-orange-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-800/70">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-stone-700 dark:text-stone-300">{agr.agreementCode}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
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
              <p className="mt-2 font-bold text-stone-900 dark:text-stone-100">{agr.msmeName}</p>
              <p className="text-xs text-stone-600 dark:text-stone-400">
                {agr.jobTitle} &bull; {agr.durationDays} {t("common.days")} &bull; ₹
                {agr.totalWageInr.toLocaleString("en-IN")}
              </p>
              <button
                type="button"
                onClick={() => setActiveAgreement(agr)}
                className="mt-3 min-h-[44px] w-full rounded-lg bg-orange-600 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-700"
              >
                {agr.status === "pending_worker_otp"
                  ? t("worker.acceptWithOtp")
                  : agr.status === "active"
                  ? t("worker.rateEmployer")
                  : t("worker.viewTerms")}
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
