import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  CheckCircle2,
  FileCheck2,
  MapPin,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { CLUSTERS, getDistrictAnalytics } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const analytics = getDistrictAnalytics();

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#9A3412] via-[#C2410C] to-[#EA580C] p-6 text-white shadow-lg sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-100 ring-1 ring-white/25">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Seva First Innovation Challenge 2026 &bull; Eastern Region (WB, Bihar &amp; Jharkhand)
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              KaajSetu: Connecting MSMEs with Verified Local Skilled Workers
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-orange-50 sm:text-base">
              Hyperlocal 2–15 km radius job matching, real-time calendar availability, state-tailored
              bilingual work agreements (Bengali &amp; English in WB; Hindi &amp; English in Bihar
              &amp; Jharkhand), and Portable Skill Passports.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/msme"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FFFDF9] px-5 py-3 text-sm font-bold text-orange-800 shadow hover:bg-amber-100"
              >
                <Building2 className="h-4 w-4" />
                Open MSME Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/worker"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-stone-950 shadow hover:bg-amber-300"
              >
                <Smartphone className="h-4 w-4" />
                Worker Mobile PWA
              </Link>
              <Link
                href="/passport/KS-WB-2026-0101"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/25"
              >
                <Award className="h-4 w-4" />
                Sample Skill Passport
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="rounded-2xl bg-[#FFFDF9]/15 p-4 ring-1 ring-white/25 backdrop-blur-xs">
              <p className="text-xs text-orange-100">Verified Skilled Workers</p>
              <p className="mt-1 text-2xl font-bold">{analytics.summary.verifiedWorkers}</p>
              <p className="mt-1 text-[11px] text-amber-200">
                ITI / NSDC &amp; DIC Camp Verified
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFFDF9]/15 p-4 ring-1 ring-white/25 backdrop-blur-xs">
              <p className="text-xs text-orange-100">Udyam-Verified MSMEs</p>
              <p className="mt-1 text-2xl font-bold">{analytics.summary.activeMsmes}</p>
              <p className="mt-1 text-[11px] text-orange-100">
                {analytics.summary.totalJobs} active &amp; completed jobs
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFFDF9]/15 p-4 ring-1 ring-white/25 backdrop-blur-xs">
              <p className="text-xs text-orange-100">Avg. Vacancy Fill Time</p>
              <p className="mt-1 text-2xl font-bold">
                {analytics.summary.avgVacancyFillHours} hrs
              </p>
              <p className="mt-1 text-[11px] text-amber-200">Target: &lt; 48 hrs</p>
            </div>
            <div className="rounded-2xl bg-[#FFFDF9]/15 p-4 ring-1 ring-white/25 backdrop-blur-xs">
              <p className="text-xs text-orange-100">Earnings Facilitated</p>
              <p className="mt-1 text-2xl font-bold">
                ₹{analytics.summary.totalEarningsFacilitatedInr.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-orange-100">Direct local livelihoods</p>
            </div>
          </div>
        </div>
      </section>

      {/* End-to-End Prototype Workflow */}
      <section className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-stone-900">
              End-to-End Prototype Workflow (Live MVP)
            </h2>
            <p className="text-sm text-stone-600">
              Test the complete KaajSetu loop across all four stakeholder views.
            </p>
          </div>
          <Link
            href="/onboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-700 hover:text-orange-800"
          >
            <UserPlus className="h-4 w-4" />
            Onboard New Worker / MSME &rarr;
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/msme"
            className="group rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 transition hover:border-orange-500 hover:shadow-md"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 text-sm font-bold text-orange-800">
              1
            </span>
            <h3 className="mt-3 font-bold text-stone-900 group-hover:text-orange-700">
              Post MSME Requirement
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Udyam-verified MSME posts a 10-day Machine Operator batch with 2–15 km commute radius
              and bilingual terms.
            </p>
          </Link>

          <Link
            href="/msme"
            className="group rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 transition hover:border-orange-500 hover:shadow-md"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-sm font-bold text-amber-800">
              2
            </span>
            <h3 className="mt-3 font-bold text-stone-900 group-hover:text-orange-700">
              Multi-Factor Matching
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Python / TS parity engine ranks verified workers by OpenStreetMap Haversine distance,
              skill tags, calendar availability, and trust rating.
            </p>
          </Link>

          <Link
            href="/worker"
            className="group rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 transition hover:border-orange-500 hover:shadow-md"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-sm font-bold text-orange-700 ring-1 ring-orange-200">
              3
            </span>
            <h3 className="mt-3 font-bold text-stone-900 group-hover:text-orange-700">
              State-Tailored Bilingual PWA
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Bengali &amp; English in WB, Hindi &amp; English in Bihar &amp; Jharkhand—with voice
              prompts, availability calendar, and OTP work orders.
            </p>
          </Link>

          <Link
            href="/passport/KS-WB-2026-0101"
            className="group rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 transition hover:border-orange-500 hover:shadow-md"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-200/70 text-sm font-bold text-amber-900">
              4
            </span>
            <h3 className="mt-3 font-bold text-stone-900 group-hover:text-orange-700">
              Portable Skill Passport
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Job completion &amp; OTP endorsement automatically update a QR-verifiable,
              tamper-evident Skill Passport without needing a résumé.
            </p>
          </Link>
        </div>
      </section>

      {/* Regional Industrial Clusters */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-stone-900">
              Active Eastern Region Industrial Clusters
            </h2>
            <p className="text-sm text-stone-600">
              State-matched language packs: Bengali + English (WB) and Hindi + English (Bihar &amp;
              Jharkhand).
            </p>
          </div>
          <Link
            href="/dic"
            className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-[#FFFDF9] px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-orange-50"
          >
            <BarChart3 className="h-4 w-4 text-orange-700" />
            View DIC Employment Analytics
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {CLUSTERS.map((cluster) => {
            const stats = analytics.byCluster.find((b) => b.clusterId === cluster.id);
            const langBadge =
              cluster.primaryLanguage === "bn" ? "Bengali + English" : "Hindi + English";
            return (
              <div
                key={cluster.id}
                className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-semibold text-orange-800">
                        <MapPin className="h-3 w-3" />
                        {cluster.state}
                      </span>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200">
                        {langBadge}
                      </span>
                    </div>
                    <h3 className="mt-2 font-bold text-stone-900">{cluster.name}</h3>
                    <p className="text-xs text-stone-500">{cluster.dicOfficeName}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {cluster.dominantTrades.slice(0, 4).map((trade) => (
                    <span
                      key={trade}
                      className="rounded-md bg-orange-50 px-2 py-1 text-[11px] font-medium text-stone-700 ring-1 ring-orange-100"
                    >
                      {trade}
                    </span>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-orange-100 pt-3 text-center text-xs">
                  <div>
                    <p className="text-stone-500">Workers</p>
                    <p className="font-bold text-stone-900">{stats?.verifiedWorkers ?? 0}</p>
                  </div>
                  <div>
                    <p className="text-stone-500">MSMEs</p>
                    <p className="font-bold text-stone-900">{stats?.msmes ?? 0}</p>
                  </div>
                  <div>
                    <p className="text-stone-500">Jobs</p>
                    <p className="font-bold text-stone-900">{stats?.jobsPosted ?? 0}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Architecture & Sustainability */}
      <section className="grid gap-6 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-orange-700">
            <ShieldCheck className="h-5 w-5" />
            <h3 className="font-bold text-stone-900">Trust &amp; Verification Architecture</h3>
          </div>
          <ul className="space-y-2 text-sm text-stone-600">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
              <span>
                <strong>MSME Verification:</strong> Udyam Registration ID &amp; GST checks ensure
                every posted job is authentic and wage-compliant.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
              <span>
                <strong>Worker Credibility:</strong> ITI/NSDC credentials, DIC camp verification,
                and SHA-256 tamper-evident Skill Passport logs.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
              <span>
                <strong>Dispute Prevention:</strong> Bilingual digital work agreements with OTP
                sign-off and two-way post-completion trust ratings.
              </span>
            </li>
          </ul>
        </div>

        <div className="space-y-3 rounded-xl border border-orange-100 bg-orange-50/70 p-5">
          <div className="flex items-center gap-2 text-amber-800">
            <FileCheck2 className="h-5 w-5" />
            <h3 className="font-bold text-stone-900">Freemium MSME &amp; Institutional Model</h3>
          </div>
          <p className="text-sm text-stone-700">
            Designed for micro-enterprise affordability: <strong>₹0 upfront SaaS fee</strong> and
            free job posting, with a nominal <strong>₹99–₹199 facilitation fee</strong> only upon
            confirmed worker placement—paired with annual DIC &amp; CSR district analytics
            licensing.
          </p>
          <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
            <div className="rounded-lg bg-[#FFFDF9] p-2.5 ring-1 ring-orange-200">
              <p className="text-stone-500">Job Posting</p>
              <p className="font-bold text-orange-700">Free</p>
            </div>
            <div className="rounded-lg bg-[#FFFDF9] p-2.5 ring-1 ring-orange-200">
              <p className="text-stone-500">Per-Hire Fee</p>
              <p className="font-bold text-stone-900">₹99–₹199</p>
            </div>
            <div className="rounded-lg bg-[#FFFDF9] p-2.5 ring-1 ring-orange-200">
              <p className="text-stone-500">Pilot Budget</p>
              <p className="font-bold text-stone-900">₹55,000</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
