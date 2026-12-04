import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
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
import { PassportPrintButton } from "@/components/PassportPrintButton";
import { CLUSTERS, getWorkerByIdOrCode, listPassportLogs, listWorkers } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SkillPassportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const worker = getWorkerByIdOrCode(id);
  if (!worker) {
    notFound();
  }

  const logs = listPassportLogs(worker.id);
  const allWorkers = listWorkers();
  const cluster = CLUSTERS.find((c) => c.id === worker.clusterId) ?? CLUSTERS[0];
  const verifyUrl = `https://karmareturns.local/passport/${worker.passportCode}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    margin: 1,
    width: 160,
    color: { dark: "#1c1917", light: "#ffffff" },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      {/* Quick Worker Switcher (hidden on print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-[#FFFDF9] px-4 py-3">
        <span className="text-xs font-semibold text-stone-600">
          Switch Sample Skill Passport:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {allWorkers.slice(0, 6).map((w) => (
            <Link
              key={w.id}
              href={`/passport/${w.passportCode}`}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                w.id === worker.id
                  ? "bg-orange-600 text-white"
                  : "bg-orange-50 text-stone-700 hover:bg-orange-100"
              }`}
            >
              {w.name} ({w.passportCode})
            </Link>
          ))}
        </div>
      </div>

      {/* Main Tamper-Evident Passport Card */}
      <div className="overflow-hidden rounded-3xl border border-orange-200 bg-[#FFFDF9] shadow-md">
        <div className="bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#EA580C] p-6 text-white sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-200">
                  <Award className="h-3.5 w-3.5" />
                  KARMARETURNS PORTABLE SKILL PASSPORT
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                    worker.verificationStatus === "verified"
                      ? "bg-emerald-400/20 text-emerald-100 ring-1 ring-emerald-200/50"
                      : "bg-amber-400/20 text-amber-100 ring-1 ring-amber-200/50"
                  }`}
                >
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {worker.verificationStatus === "verified"
                    ? "ITI / DIC Verified"
                    : "Pending Verification"}
                </span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {worker.name}
              </h1>
              <p className="text-sm text-orange-50">
                {worker.primaryTrade} &bull; <strong>{worker.experienceTier}</strong> (
                {worker.experienceYears} years experience)
              </p>
              <p className="text-xs text-orange-100">
                <MapPin className="mr-1 inline h-3.5 w-3.5" />
                {worker.locality} &bull; {cluster.name} ({cluster.state})
              </p>
            </div>

            <div className="flex flex-col items-center gap-2 rounded-2xl bg-[#FFFDF9] p-3 text-stone-900 shadow">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt={`QR Verification for ${worker.passportCode}`}
                className="h-28 w-28"
              />
              <span className="font-mono text-[11px] font-bold text-stone-800">
                {worker.passportCode}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-4 text-xs">
            <div className="flex items-center gap-1.5 font-mono text-orange-100">
              <Lock className="h-3.5 w-3.5 text-amber-300" />
              SHA-256 Integrity Seal: <strong className="text-white">{worker.passportHash}</strong>
            </div>
            <PassportPrintButton />
          </div>
        </div>

        {/* Credentials & Summary Metrics */}
        <div className="grid gap-6 p-6 sm:grid-cols-12 sm:p-8">
          <div className="space-y-5 sm:col-span-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-orange-200 bg-orange-50/50 p-4">
                <p className="text-xs text-stone-500">Employer Trust Rating</p>
                <p className="mt-1 flex items-center gap-1 text-2xl font-extrabold text-stone-900">
                  {worker.trustRating}
                  <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
                </p>
              </div>
              <div className="rounded-2xl border border-orange-200 bg-orange-50/50 p-4">
                <p className="text-xs text-stone-500">Completed Contracts</p>
                <p className="mt-1 text-2xl font-extrabold text-orange-700">
                  {worker.completedJobsCount}
                </p>
              </div>
              <div className="col-span-2 rounded-2xl border border-orange-300 bg-orange-50 p-4">
                <p className="text-xs font-medium text-orange-800">
                  Verified Local Earnings Logged
                </p>
                <p className="mt-1 text-2xl font-extrabold text-orange-950">
                  ₹{worker.totalEarningsInr.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-orange-200 bg-white p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <ShieldCheck className="h-4 w-4 text-orange-700" />
                Verified Credentials &amp; ID Check
              </h2>
              <div className="space-y-2 text-xs text-stone-700">
                <div className="flex items-center gap-1.5">
                  <Fingerprint className="h-3.5 w-3.5 text-emerald-700" />
                  <span>ID Verified:</span>{" "}
                  <strong>
                    {worker.idProofType || "Aadhaar"} (XXXX-{worker.idProofLast4 || "0000"})
                  </strong>
                </div>
                <div>
                  <span className="text-stone-500">Verification Authority:</span>{" "}
                  <strong>{worker.verificationSource}</strong>
                </div>
                {worker.itiCertificateId && (
                  <div>
                    <span className="text-stone-500">ITI Certificate ID:</span>{" "}
                    <strong className="font-mono">{worker.itiCertificateId}</strong>
                  </div>
                )}
                {worker.nsdcSectorSkill && (
                  <div>
                    <span className="text-stone-500">NSDC Sector Skill:</span>{" "}
                    <strong>{worker.nsdcSectorSkill}</strong>
                  </div>
                )}
              </div>

              {worker.idDocPreview && (
                <div className="pt-2">
                  <p className="text-[11px] font-semibold uppercase text-stone-500">
                    Uploaded Credential Scan
                  </p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={worker.idDocPreview}
                    alt="Uploaded worker certificate"
                    className="mt-1.5 max-h-32 rounded-lg border border-orange-200 object-contain"
                  />
                </div>
              )}

              <div className="pt-2">
                <p className="text-[11px] font-semibold uppercase text-stone-500">
                  Verified Competency Tags
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {worker.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-stone-800 ring-1 ring-orange-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Prior Work Experience (Pre-KarmaReturns) */}
            {worker.priorExperiences.length > 0 && (
              <div className="space-y-2.5 rounded-2xl border border-orange-200 bg-white p-4">
                <h2 className="flex items-center gap-2 text-sm font-bold text-stone-900">
                  <Briefcase className="h-4 w-4 text-orange-700" />
                  Documented Prior Experience
                </h2>
                {worker.priorExperiences.map((exp, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-orange-50/50 p-3 text-xs ring-1 ring-orange-100"
                  >
                    <p className="font-bold text-stone-900">{exp.role}</p>
                    <p className="text-stone-600">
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
              <h2 className="flex items-center gap-2 text-base font-bold text-stone-900">
                <CheckCircle2 className="h-5 w-5 text-orange-700" />
                Verified KarmaReturns Work Logs &amp; Endorsements ({logs.length})
              </h2>
            </div>

            {logs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-orange-300 p-8 text-center text-sm text-stone-500">
                No completed KarmaReturns contracts logged yet. Completed MSME work agreements will
                auto-append here with OTP verification stamps.
              </div>
            ) : (
              <div className="space-y-3">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-2xl border border-orange-200 bg-orange-50/40 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-stone-900">{log.tradeRole}</p>
                        <p className="flex items-center gap-1 text-xs font-medium text-stone-600">
                          <Building2 className="h-3.5 w-3.5 text-orange-700" />
                          {log.msmeName}
                        </p>
                      </div>
                      <div className="text-right text-xs">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-900">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-600" />
                          {log.rating}/5
                        </span>
                        <p className="mt-1 font-semibold text-stone-700">
                          {log.durationDays} days &bull; ₹{log.wageEarnedInr.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <blockquote className="mt-3 rounded-xl bg-white p-3 text-xs italic text-stone-700 ring-1 ring-orange-200">
                      &ldquo;{log.endorsementText}&rdquo;
                    </blockquote>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-stone-500">
                      <span>{log.otpVerifiedStamp}</span>
                      <span>Hash: {log.recordHash}</span>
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
