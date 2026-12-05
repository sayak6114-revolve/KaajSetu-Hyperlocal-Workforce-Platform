"use client";

import { useState } from "react";
import { CheckCircle2, FileText, ShieldCheck, Star, Volume2, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import { WorkAgreement } from "@/lib/types";

interface AgreementModalProps {
  agreement: WorkAgreement;
  mode: "msme" | "worker";
  onClose: () => void;
  onUpdated: () => void;
}

export function AgreementModal({ agreement, mode, onClose, onUpdated }: AgreementModalProps) {
  const { lang, t } = useLanguage();
  const [otp, setOtp] = useState("123456");
  const [rating, setRating] = useState(5);
  const [endorsement, setEndorsement] = useState(
    "Punctual shift attendance, quality workmanship, and zero safety incidents."
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function speakTerms() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const text =
      lang === "en"
        ? `${agreement.agreementCode}. ${agreement.msmeName}. ${agreement.durationDays} ${t("common.days")}, ${t("agreement.dailyWageLabel")} ₹${agreement.dailyWageInr}. ${agreement.scopeEn}`
        : `${agreement.agreementCode}. ${agreement.scopeLocal} ${agreement.durationDays} ${t("common.days")}, ${t("agreement.dailyWageLabel")} ₹${agreement.dailyWageInr}.`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = LANGUAGE_LABELS[lang].speechLocale;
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
      if (!res.ok) throw new Error(data.error || t("auth.wrongOtpError"));
      onUpdated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("auth.wrongOtpError"));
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
      if (!res.ok) throw new Error(data.error || "Error");
      onUpdated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-xs dark:bg-black/70">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("agreement.modalTitle")}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-orange-200 bg-[#FFFDF9] shadow-xl dark:border-stone-800 dark:bg-stone-900"
      >
        <div className="flex items-center justify-between border-b border-orange-200 bg-orange-50/70 px-6 py-4 dark:border-stone-800 dark:bg-stone-800/70">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-bold text-stone-900 dark:text-stone-100">{t("agreement.modalTitle")}</h3>
              <p className="text-xs text-stone-600 dark:text-stone-400">
                {agreement.agreementCode} &bull;{" "}
                <span className="font-semibold uppercase text-orange-700 dark:text-orange-400">
                  {agreement.status.replaceAll("_", " ")}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.dismiss")}
            className="min-h-[40px] min-w-[40px] rounded-lg p-1.5 text-stone-500 hover:bg-orange-100 dark:text-stone-400 dark:hover:bg-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={speakTerms}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/50"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              {t("agreement.voiceSummaryBtn")}
            </button>
          </div>

          <div className="grid gap-3 rounded-xl border border-orange-200 bg-orange-50/50 p-4 sm:grid-cols-2 dark:border-stone-800 dark:bg-stone-800/60">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                {t("agreement.employerLabel")}
              </p>
              <p className="font-semibold text-stone-900 dark:text-stone-100">{agreement.msmeName}</p>
              <p className="text-xs font-medium text-orange-700 dark:text-orange-400">{agreement.msmeUdyamId}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                {t("agreement.workerLabel")}
              </p>
              <p className="font-semibold text-stone-900 dark:text-stone-100">{agreement.workerName}</p>
              <p className="text-xs text-stone-600 dark:text-stone-400">
                {agreement.workerPassportCode} &bull; {agreement.workerTrade}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-orange-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-800/80">
              <p className="text-xs text-stone-500 dark:text-stone-400">{t("agreement.durationLabel")}</p>
              <p className="text-lg font-bold text-stone-900 dark:text-stone-100">
                {agreement.durationDays} {t("common.days")}
              </p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                {agreement.startDate} &rarr; {agreement.endDate}
              </p>
            </div>
            <div className="rounded-xl border border-orange-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-800/80">
              <p className="text-xs text-stone-500 dark:text-stone-400">{t("agreement.dailyWageLabel")}</p>
              <p className="text-lg font-bold text-stone-900 dark:text-stone-100">₹{agreement.dailyWageInr}</p>
            </div>
            <div className="rounded-xl border border-orange-300 bg-orange-50 p-3 dark:border-orange-800/60 dark:bg-orange-950/40">
              <p className="text-xs font-medium text-orange-800 dark:text-orange-300">
                {t("agreement.totalValueLabel")}
              </p>
              <p className="text-lg font-bold text-orange-900 dark:text-orange-200">
                ₹{agreement.totalWageInr.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-orange-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-800/80">
            <div>
              <p className="text-xs font-semibold uppercase text-stone-500 dark:text-stone-400">
                {lang === "en" ? t("agreement.englishScopeLabel") : t("agreement.localScopeLabel")}
              </p>
              <p className="mt-1 text-sm font-medium text-stone-900 dark:text-stone-100">
                {lang === "en" ? agreement.scopeEn : agreement.scopeLocal}
              </p>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
              <ShieldCheck className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
              {t("agreement.guaranteeLabel")}
            </p>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          )}

          {agreement.status === "pending_worker_otp" && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800/60 dark:bg-amber-950/40">
              <p className="text-sm font-semibold text-amber-950 dark:text-amber-200">
                {t("agreement.otpPromptLabel")}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  maxLength={6}
                  inputMode="numeric"
                  className="min-h-[44px] w-36 rounded-lg border border-amber-300 bg-white px-3 py-2 font-mono text-sm font-semibold text-stone-900 dark:border-amber-800 dark:bg-stone-900 dark:text-stone-100"
                  placeholder="123456"
                />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSignOtp}
                  className="min-h-[44px] rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
                >
                  {submitting ? t("auth.verifying") : t("agreement.signBtn")}
                </button>
              </div>
            </div>
          )}

          {agreement.status === "active" && (
            <div className="space-y-3 rounded-xl border border-orange-200 bg-orange-50/70 p-4 dark:border-stone-800 dark:bg-stone-800/60">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-stone-700 dark:text-stone-300">
                  {t("agreement.ratingLabel")}:
                </span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="min-h-[36px] min-w-[36px] p-1"
                    aria-label={`${star}/5`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= rating ? "fill-amber-400 text-amber-500" : "text-stone-300 dark:text-stone-600"
                      }`}
                    />
                  </button>
                ))}
              </div>
              {mode === "msme" && (
                <div>
                  <label
                    htmlFor="agreement-endorsement"
                    className="block text-xs font-medium text-stone-700 dark:text-stone-300"
                  >
                    {t("agreement.endorsementLabel")}
                  </label>
                  <textarea
                    id="agreement-endorsement"
                    rows={2}
                    value={endorsement}
                    onChange={(e) => setEndorsement(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  />
                </div>
              )}
              <button
                type="button"
                disabled={submitting}
                onClick={handleComplete}
                className="flex min-h-[44px] items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {submitting ? t("common.loading") : t("agreement.completeBtn")}
              </button>
            </div>
          )}

          {agreement.status === "completed" && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
              <p className="font-semibold">
                {agreement.agreementCode} &bull; {agreement.endorsementOtpCode}
              </p>
              {agreement.employerEndorsement && (
                <p className="mt-1 text-xs italic text-emerald-800 dark:text-emerald-300">
                  &ldquo;{agreement.employerEndorsement}&rdquo;
                </p>
              )}
              <p className="mt-2 text-xs">
                {agreement.msmeRatingForWorker ?? 5}/5 &bull;{" "}
                {agreement.workerRatingForMsme ?? 5}/5
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
