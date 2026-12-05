"use client";

import Link from "next/link";
import {
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Fingerprint,
  Lock,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { PassportPrintButton } from "@/components/PassportPrintButton";
import { Cluster, SkillPassportLog, Worker } from "@/lib/types";

export function PassportClient({
  worker,
  cluster,
  logs,
  allWorkers,
  qrDataUrl,
}: {
  worker: Worker;
  cluster: Cluster;
  logs: SkillPassportLog[];
  allWorkers: Worker[];
  qrDataUrl: string;
}) {
  const { t } = useLanguage();

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      {/* Quick Worker Switcher (hidden on print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-[#FFFDF9] px-4 py-3 dark:border-stone-800 dark:bg-stone-900">
        <span className="text-xs font-semibold text-stone-600 dark:text-stone-400">
          {t("passport.switchSampleLabel")}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {allWorkers.slice(0, 6).map((w) => (
            <Link
              key={w.id}
              href={`/passport/${w.passportCode}`}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                w.id === worker.id
                  ? "bg-orange-600 text-white"
                  : "bg-orange-50 text-stone-700 hover:bg-orange-100 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
              }`}
            >
              {w.name} ({w.passportCode})
            </Link>
          ))}
        </div>
      </div>

      {/* Main Tamper-Evident Passport Card */}
      <div className="overflow-hidden rounded-3xl border border-orange-200 bg-[#FFFDF9] shadow-md dark:border-stone-800 dark:bg-stone-900">
        <div className="bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#EA580C] p-6 text-white sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-200">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("passport.badge")}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                    worker.verificationStatus === "verified"
                      ? "bg-emerald-400/20 text-emerald-100 ring-1 ring-emerald-200/50"
                      : "bg-amber-400/20 text-amber-100 ring-1 ring-amber-200/50"
                  }`}
                >
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {worker.verificationStatus === "verified"
                    ? t("passport.verifiedBadge")
                    : t("passport.pendingBadge")}
                </span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {worker.name}
              </h1>
              <p className="text-sm text-orange-50">
                {worker.primaryTrade} &bull; <strong>{worker.experienceTier}</strong> (
                {worker.experienceYears} {t("passport.yearsExp")})
              </p>
              <p className="text-xs text-orange-100">
                <MapPin className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                {worker.locality} &bull; {cluster.name} ({cluster.state})
              </p>
            </div>

            <div className="flex flex-col items-center gap-2 rounded-2xl bg-[#FFFDF9] p-3 text-stone-900 shadow">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt={`QR ${worker.passportCode}`}
                className="h-28 w-28"
              />
              <span className="font-mono text-[11px] font-bold text-stone-800">
                {worker.passportCode}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-4 text-xs">
            <div className="flex items-center gap-1.5 font-mono text-orange-100">
              <Lock className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              {t("passport.shaSeal")} <strong className="text-white">{worker.passportHash}</strong>
            </div>
            <PassportPrintButton />
          </div>
        </div>

        {/* Credentials & Summary Metrics */}
        <div className="grid gap-6 p-6 sm:grid-cols-12 sm:p-8">
          <div className="space-y-5 sm:col-span-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-orange-200 bg-orange-50/50 p-4 dark:border-stone-800 dark:bg-stone-800/60">
                <p className="text-xs text-stone-500 dark:text-stone-400">{t("passport.trustRatingLabel")}</p>
                <p className="mt-1 flex items-center gap-1 text-2xl font-extrabold text-stone-900 dark:text-stone-100">
                  {worker.trustRating}
                  <Star className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden="true" />
                </p>
              </div>
              <div className="rounded-2xl border border-orange-200 bg-orange-50/50 p-4 dark:border-stone-800 dark:bg-stone-800/60">
                <p className="text-xs text-stone-500 dark:text-stone-400">{t("passport.completedContractsLabel")}</p>
                <p className="mt-1 text-2xl font-extrabold text-orange-700 dark:text-orange-400">
                  {worker.completedJobsCount}
                </p>
              </div>
              <div className="col-span-2 rounded-2xl border border-orange-300 bg-orange-50 p-4 dark:border-orange-800/60 dark:bg-orange-950/40">
                <p className="text-xs font-medium text-orange-800 dark:text-orange-300">
                  {t("passport.verifiedEarningsLabel")}
                </p>
                <p className="mt-1 text-2xl font-extrabold text-orange-950 dark:text-orange-100">
                  ₹{worker.totalEarningsInr.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-orange-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-800/70">
              <h2 className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-stone-100">
                <ShieldCheck className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
                {t("passport.credentialsHeading")}
              </h2>
              <div className="space-y-2 text-xs text-stone-700 dark:text-stone-300">
                <div className="flex items-center gap-1.5">
                  <Fingerprint className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  <span>{t("passport.idVerifiedLabel")}</span>{" "}
                  <strong>
                    {worker.idProofType || "Aadhaar"} (XXXX-{worker.idProofLast4 || "0000"})
                  </strong>
                </div>
                <div>
                  <span className="text-stone-500 dark:text-stone-400">{t("passport.authorityLabel")}</span>{" "}
                  <strong>{worker.verificationSource}</strong>
                </div>
                {worker.itiCertificateId && (
                  <div>
                    <span className="text-stone-500 dark:text-stone-400">{t("passport.itiIdLabel")}</span>{" "}
                    <strong className="font-mono">{worker.itiCertificateId}</strong>
                  </div>
                )}
                {worker.nsdcSectorSkill && (
                  <div>
                    <span className="text-stone-500 dark:text-stone-400">{t("passport.nsdcSkillLabel")}</span>{" "}
                    <strong>{worker.nsdcSectorSkill}</strong>
                  </div>
                )}
              </div>

              {worker.idDocPreview && (
                <div className="pt-2">
                  <p className="text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400">
                    {t("passport.uploadedScanLabel")}
                  </p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={worker.idDocPreview}
                    alt={t("passport.uploadedScanLabel")}
                    className="mt-1.5 max-h-32 rounded-lg border border-orange-200 object-contain dark:border-stone-700"
                  />
                </div>
              )}

              <div className="pt-2">
                <p className="text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400">
                  {t("passport.competencyTagsLabel")}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {worker.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-stone-800 ring-1 ring-orange-200 dark:bg-stone-900 dark:text-stone-200 dark:ring-stone-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {worker.priorExperiences.length > 0 && (
              <div className="space-y-2.5 rounded-2xl border border-orange-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-800/70">
                <h2 className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-stone-100">
                  <Briefcase className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
                  {t("passport.priorExpHeading")}
                </h2>
                {worker.priorExperiences.map((exp, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-orange-50/50 p-3 text-xs ring-1 ring-orange-100 dark:bg-stone-900/80 dark:ring-stone-700"
                  >
                    <p className="font-bold text-stone-900 dark:text-stone-100">{exp.role}</p>
                    <p className="text-stone-600 dark:text-stone-400">
                      {exp.employer} &bull; {exp.location} ({exp.years} yrs)
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Verified Work History & Endorsements */}
          <div className="space-y-4 sm:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-stone-900 dark:text-stone-100">
                <CheckCircle2 className="h-5 w-5 text-orange-700 dark:text-orange-400" aria-hidden="true" />
                {t("passport.workLogsHeading")} ({logs.length})
              </h2>
            </div>

            {logs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-orange-300 p-8 text-center text-sm text-stone-500 dark:border-stone-700 dark:text-stone-400">
                {t("empty.passportLogsTitle")}
              </div>
            ) : (
              <div className="space-y-3">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-2xl border border-orange-200 bg-orange-50/40 p-4 dark:border-stone-800 dark:bg-stone-800/60"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-stone-900 dark:text-stone-100">{log.tradeRole}</p>
                        <p className="flex items-center gap-1 text-xs font-medium text-stone-600 dark:text-stone-400">
                          <Building2 className="h-3.5 w-3.5 text-orange-700 dark:text-orange-400" aria-hidden="true" />
                          {log.msmeName}
                        </p>
                      </div>
                      <div className="text-right text-xs">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                          {log.rating}/5
                        </span>
                        <p className="mt-1 font-semibold text-stone-700 dark:text-stone-300">
                          {log.durationDays} {t("common.days")} &bull; ₹
                          {log.wageEarnedInr.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <blockquote className="mt-3 rounded-xl bg-white p-3 text-xs italic text-stone-700 ring-1 ring-orange-200 dark:bg-stone-900 dark:text-stone-300 dark:ring-stone-700">
                      &ldquo;{log.endorsementText}&rdquo;
                    </blockquote>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-stone-500 dark:text-stone-400">
                      <span>{log.otpVerifiedStamp}</span>
                      <span>
                        {t("passport.hashLabel")} {log.recordHash}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
