"use client";

import { useState } from "react";
import { CheckCircle2, FileText, ShieldCheck, Star, Volume2, X } from "lucide-react";
import { REGIONAL_PACKS, getAllowedLanguagesForCluster } from "@/lib/i18n";
import { LanguageCode, WorkAgreement } from "@/lib/types";

interface AgreementModalProps {
  agreement: WorkAgreement;
  mode: "msme" | "worker";
  onClose: () => void;
  onUpdated: () => void;
}

export function AgreementModal({ agreement, mode, onClose, onUpdated }: AgreementModalProps) {
  const allowedLangs = getAllowedLanguagesForCluster(
    agreement.clusterId || agreement.msmeUdyamId || agreement.workerPassportCode
  );
  const initialLang = allowedLangs.includes(agreement.language)
    ? agreement.language
    : allowedLangs[0];

  const [lang, setLang] = useState<LanguageCode>(initialLang);
  const [otp, setOtp] = useState("123456");
  const [rating, setRating] = useState(5);
  const [endorsement, setEndorsement] = useState(
    "Punctual shift attendance, quality workmanship, and zero safety incidents."
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pack = REGIONAL_PACKS[lang];
  const regionalLabel = allowedLangs.includes("bn") ? "বাংলা" : "हिन्दी";

  function speakTerms() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const text =
      lang === "en"
        ? `Digital Work Order ${agreement.agreementCode}. Employer ${agreement.msmeName}. Duration ${agreement.durationDays} days. Daily wage ${agreement.dailyWageInr} rupees. Total contract value ${agreement.totalWageInr} rupees. ${agreement.scopeEn}`
        : `${agreement.agreementCode}. ${agreement.scopeLocal} ${agreement.durationDays} ${pack.daysLabel}, ${pack.dailyWageLabel} ${agreement.dailyWageInr} rupees.`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = pack.speechLocale;
    window.speechSynthesis.speak(utter);
  }

  async function handleSignOtp() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/agreements/${agreement.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sign", otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to verify OTP");
      onUpdated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error verifying OTP");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleComplete() {
    setSubmitting(true);
    setError(null);
    try {
      const payload =
        mode === "msme"
          ? {
              action: "complete",
              msmeRatingForWorker: rating,
              employerEndorsement: endorsement,
            }
          : {
              action: "complete",
              workerRatingForMsme: rating,
            };
      const res = await fetch(`/api/agreements/${agreement.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to complete agreement");
      onUpdated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error completing contract");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-orange-200 bg-[#FFFDF9] shadow-xl">
        <div className="flex items-center justify-between border-b border-orange-200 bg-orange-50/70 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100 text-orange-700">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-bold text-stone-900">{pack.agreementTermsTitle}</h3>
              <p className="text-xs text-stone-600">
                Code: {agreement.agreementCode} &bull; Status:{" "}
                <span className="font-semibold uppercase text-orange-700">
                  {agreement.status.replaceAll("_", " ")}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-orange-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1.5">
              {allowedLangs.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    lang === code
                      ? "bg-orange-600 text-white shadow-2xs"
                      : "bg-orange-50 text-stone-700 ring-1 ring-orange-200 hover:bg-orange-100"
                  }`}
                >
                  {REGIONAL_PACKS[code].nativeLabel}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={speakTerms}
              className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              <Volume2 className="h-4 w-4" />
              {pack.listenPrompt}
            </button>
          </div>

          <div className="grid gap-3 rounded-xl border border-orange-200 bg-orange-50/50 p-4 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                MSME Employer (Verified)
              </p>
              <p className="font-semibold text-stone-900">{agreement.msmeName}</p>
              <p className="text-xs font-medium text-orange-700">{agreement.msmeUdyamId}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                Verified Skilled Worker
              </p>
              <p className="font-semibold text-stone-900">{agreement.workerName}</p>
              <p className="text-xs text-stone-600">
                Passport: {agreement.workerPassportCode} &bull; {agreement.workerTrade}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-orange-200 bg-white p-3">
              <p className="text-xs text-stone-500">Duration</p>
              <p className="text-lg font-bold text-stone-900">
                {agreement.durationDays} {pack.daysLabel}
              </p>
              <p className="text-[11px] text-stone-500">
                {agreement.startDate} to {agreement.endDate}
              </p>
            </div>
            <div className="rounded-xl border border-orange-200 bg-white p-3">
              <p className="text-xs text-stone-500">{pack.dailyWageLabel}</p>
              <p className="text-lg font-bold text-stone-900">₹{agreement.dailyWageInr}</p>
              <p className="text-[11px] text-stone-500">Per 8-hr shift</p>
            </div>
            <div className="rounded-xl border border-orange-300 bg-orange-50 p-3">
              <p className="text-xs font-medium text-orange-800">{pack.totalValueLabel}</p>
              <p className="text-lg font-bold text-orange-900">
                ₹{agreement.totalWageInr.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-orange-700">Dispute-protected</p>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-orange-200 bg-white p-4">
            <div>
              <p className="text-xs font-semibold uppercase text-stone-500">
                English Work Scope
              </p>
              <p className="mt-1 text-sm text-stone-800">{agreement.scopeEn}</p>
            </div>
            <div className="border-t border-orange-100 pt-3">
              <p className="text-xs font-semibold uppercase text-orange-700">
                Regional Language Scope ({regionalLabel})
              </p>
              <p className="mt-1 text-sm font-medium text-stone-900">{agreement.scopeLocal}</p>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-stone-500">
              <ShieldCheck className="h-4 w-4 text-orange-700" />
              {pack.agreementGuarantee}
            </p>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          {agreement.status === "pending_worker_otp" && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
              <p className="text-sm font-semibold text-amber-950">
                Worker OTP Confirmation Required
              </p>
              <p className="mt-1 text-xs text-amber-900">
                Simulated WhatsApp / SMS OTP sent to worker mobile. Enter 6-digit OTP (demo:{" "}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono">123456</code>) to
                activate this contract.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  maxLength={6}
                  className="w-36 rounded-lg border border-amber-300 bg-white px-3 py-2 font-mono text-sm font-semibold text-stone-900"
                  placeholder="123456"
                />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSignOtp}
                  className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
                >
                  {submitting ? "Verifying..." : pack.signAgreementOtp}
                </button>
              </div>
            </div>
          )}

          {agreement.status === "active" && (
            <div className="space-y-3 rounded-xl border border-orange-200 bg-orange-50/70 p-4">
              <p className="text-sm font-semibold text-orange-950">
                {mode === "msme"
                  ? "Job Completion Sign-Off & Auto-Update Skill Passport"
                  : "Rate Employer & Complete Contract"}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-stone-700">Trust Rating:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-0.5"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= rating ? "fill-amber-400 text-amber-500" : "text-stone-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              {mode === "msme" && (
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    OTP-Authenticated Employer Endorsement (Added to Worker Skill Passport)
                  </label>
                  <textarea
                    rows={2}
                    value={endorsement}
                    onChange={(e) => setEndorsement(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900"
                  />
                </div>
              )}
              <button
                type="button"
                disabled={submitting}
                onClick={handleComplete}
                className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                {submitting ? "Recording Sign-off..." : "Confirm Completion & Update Passport"}
              </button>
            </div>
          )}

          {agreement.status === "completed" && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p className="font-semibold">
                Completed &amp; Logged to Portable Skill Passport ({agreement.endorsementOtpCode})
              </p>
              {agreement.employerEndorsement && (
                <p className="mt-1 text-xs italic text-emerald-800">
                  &ldquo;{agreement.employerEndorsement}&rdquo;
                </p>
              )}
              <p className="mt-2 text-xs">
                MSME Rating for Worker: {agreement.msmeRatingForWorker ?? 5}/5 &bull; Worker
                Rating for MSME: {agreement.workerRatingForMsme ?? 5}/5
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
