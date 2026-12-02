import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  ClipboardList,
  Database,
  IndianRupee,
  Layers,
  Milestone,
} from "lucide-react";
import { getDistrictAnalytics, getSystemIntegrationStatus } from "@/lib/db";

export const dynamic = "force-dynamic";

const BUDGET_ITEMS = [
  {
    category: "Cloud, Maps & SMS/OTP",
    items:
      "Cloud VPS hosting, PostgreSQL database, Supabase auth, OpenStreetMap APIs, and transactional SMS/WhatsApp alerts.",
    cost: "₹18,000",
  },
  {
    category: "Development & Localization",
    items:
      "Student-led MVP engineering (open-source stack), regional language translation, and bilingual voice-prompt recording.",
    cost: "₹12,000",
  },
  {
    category: "Cluster Onboarding & Verification Drives",
    items:
      "Printed regional guides, QR Skill Passport cards, and 4 on-ground registration camps at local ITIs and MSME hubs.",
    cost: "₹25,000",
  },
];

const ROADMAP = [
  {
    phase: "Phase 1: Prototype",
    duration: "Weeks 1–4",
    deliverables:
      "Complete core web/PWA UI, Python matching engine, Skill Passport generator, and SFIC 2026 prototype submission.",
  },
  {
    phase: "Phase 2: Onboarding",
    duration: "Weeks 5–8",
    deliverables:
      "Partner with target industrial cluster; register and verify 20 MSMEs and 50–100 skilled workers via ITI/DIC drives.",
  },
  {
    phase: "Phase 3: Live Pilot",
    duration: "Weeks 9–16",
    deliverables:
      "Execute live short-term job matching, bilingual digital work agreements, completion sign-offs, and two-way ratings.",
  },
  {
    phase: "Phase 4: Evaluation",
    duration: "Weeks 17–20",
    deliverables:
      "Audit pilot KPIs (fill time, worker earnings, retention), refine regional UX, and prepare multi-cluster expansion playbook.",
  },
];

export default function PrototypeEvidencePage() {
  const analytics = getDistrictAnalytics();
  const integrations = getSystemIntegrationStatus();

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#EA580C] p-6 text-white shadow-md">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
          <ClipboardList className="h-4 w-4" />
          SEVA FIRST INNOVATION CHALLENGE 2026 &bull; PROTOTYPE EVIDENCE &amp; PILOT PLAN
        </div>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
          Pilot Budget, 20-Week Roadmap &amp; Submission Evidence
        </h1>
        <p className="mt-1 text-sm text-orange-50">
          Complete technical readiness, cost &amp; sustainability breakdown, and live end-to-end
          walkthrough links for judges and DIC advisors.
        </p>
      </div>

      {/* Live System Integration Readiness */}
      <section className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5">
        <h2 className="flex items-center gap-2 font-bold text-stone-900">
          <Database className="h-5 w-5 text-orange-700" />
          System Integration &amp; Cloud Readiness
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-orange-200 bg-white p-3.5 text-xs">
            <p className="text-stone-500">Database Layer</p>
            <p className="mt-1 font-bold text-stone-900">{integrations.databaseMode}</p>
          </div>
          <div className="rounded-xl border border-orange-200 bg-white p-3.5 text-xs">
            <p className="text-stone-500">Mobile OTP Auth</p>
            <p className="mt-1 font-bold text-stone-900">
              {integrations.supabaseOtpConfigured
                ? "Live Supabase Phone Auth"
                : "Signed Session + Sandbox SMS OTP"}
            </p>
          </div>
          <div className="rounded-xl border border-orange-200 bg-white p-3.5 text-xs">
            <p className="text-stone-500">WhatsApp / SMS Alerts</p>
            <p className="mt-1 font-bold text-stone-900">
              {integrations.whatsappApiConfigured
                ? "Live Meta Cloud API"
                : "WhatsApp Cloud Adapter + Outbox Log"}
            </p>
          </div>
          <div className="rounded-xl border border-orange-200 bg-white p-3.5 text-xs">
            <p className="text-stone-500">₹99–₹199 Facilitation Billing</p>
            <p className="mt-1 font-bold text-stone-900">
              {integrations.razorpayConfigured
                ? "Live Razorpay Checkout"
                : "Active Invoice Ledger + UPI Sandbox"}
            </p>
          </div>
        </div>
      </section>

      {/* Budget & Roadmap */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5">
          <h2 className="flex items-center gap-2 font-bold text-stone-900">
            <IndianRupee className="h-5 w-5 text-orange-700" />
            Cost &amp; Funding Plan (20-Week Pilot: ₹55,000)
          </h2>
          <div className="mt-4 space-y-3">
            {BUDGET_ITEMS.map((b) => (
              <div key={b.category} className="rounded-xl border border-orange-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-stone-900">{b.category}</p>
                  <span className="rounded-full bg-orange-100 px-3 py-0.5 text-xs font-extrabold text-orange-900">
                    {b.cost}
                  </span>
                </div>
                <p className="mt-1 text-xs text-stone-600">{b.items}</p>
              </div>
            ))}
            <div className="flex items-center justify-between rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white">
              <span>Total Estimated Pilot Budget</span>
              <span>₹55,000</span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5">
          <h2 className="flex items-center gap-2 font-bold text-stone-900">
            <Milestone className="h-5 w-5 text-orange-700" />
            20-Week Implementation Roadmap
          </h2>
          <div className="mt-4 space-y-3">
            {ROADMAP.map((r) => (
              <div key={r.phase} className="rounded-xl border border-orange-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-stone-900">{r.phase}</p>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                    {r.duration}
                  </span>
                </div>
                <p className="mt-1 text-xs text-stone-600">{r.deliverables}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Live Walkthrough Capture Checklist */}
      <section className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-bold text-stone-900">
            <Camera className="h-5 w-5 text-orange-700" />
            Prototype Walkthrough Screens (Ready for Challenge Portal Screenshots)
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
            <Layers className="h-3.5 w-3.5" />
            {analytics.summary.verifiedWorkers} Workers &bull; ₹
            {analytics.summary.facilitationRevenueInr} Invoiced
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              href: "/msme",
              title: "1. MSME Dashboard & Map",
              desc: "Post 10-day Machine Operator batch, filter 2–15 km on OpenStreetMap, inspect match breakdown & ₹99–₹199 invoices.",
            },
            {
              href: "/worker",
              title: "2. Worker Mobile PWA",
              desc: "Bengali/English (WB) & Hindi/English (BR/JH), dialect voice prompts, offline queue sync, calendar & OTP sign.",
            },
            {
              href: "/passport/KS-WB-2026-0101",
              title: "3. Portable Skill Passport",
              desc: "QR code, SHA-256 integrity hash, Aadhaar/e-Shram badge, prior work history & OTP employer endorsements.",
            },
            {
              href: "/kiosk",
              title: "4. DIC Kiosk & Analytics",
              desc: "Assisted walk-in worker check-in, printable QR cards, ITI document review & live pilot KPI tracking.",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xl border border-orange-200 bg-white p-4 transition hover:border-orange-500 hover:shadow-sm"
            >
              <p className="flex items-center gap-1.5 font-bold text-orange-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                {item.title}
              </p>
              <p className="mt-1.5 text-xs text-stone-600">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
