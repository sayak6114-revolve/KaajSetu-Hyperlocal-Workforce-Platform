"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Award, Building2, CheckCircle2, UserPlus } from "lucide-react";
import { REGIONAL_PACKS, getAllowedLanguagesForCluster } from "@/lib/i18n";
import { Cluster, ExperienceTier, LanguageCode, MSME, Worker } from "@/lib/types";

export default function OnboardingPage() {
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [tab, setTab] = useState<"worker" | "msme">("worker");

  // Worker form
  const [wName, setWName] = useState("");
  const [wPhone, setWPhone] = useState("+91-98300-");
  const [wCluster, setWCluster] = useState("howrah-eng");
  const [wLang, setWLang] = useState<LanguageCode>("bn");
  const [wTrade, setWTrade] = useState("Machine Operator");
  const [wSkills, setWSkills] = useState("Lathe Machine, Drilling & Boring, Vernier Caliper");
  const [wYears, setWYears] = useState(4);
  const [wTier, setWTier] = useState<ExperienceTier>("Skilled");
  const [wRate, setWRate] = useState(680);
  const [wLocality, setWLocality] = useState("Baltikuri, Howrah");
  const [wIti, setWIti] = useState("ITI-WB-HWH-2023-");
  const [wAssistedBy, setWAssistedBy] = useState("Belur ITI Camp Helpdesk");
  const [createdWorker, setCreatedWorker] = useState<Worker | null>(null);

  // MSME form
  const [mName, setMName] = useState("");
  const [mUdyam, setMUdyam] = useState("UDYAM-WB-10-");
  const [mGst, setMGst] = useState("19AABCM0000A1Z5");
  const [mCluster, setMCluster] = useState("howrah-eng");
  const [mSector, setMSector] = useState("Light Engineering & Fabrication");
  const [mAddress, setMAddress] = useState("");
  const [mPhone, setMPhone] = useState("+91-98310-");
  const [createdMsme, setCreatedMsme] = useState<MSME | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/clusters")
      .then((r) => r.json())
      .then((d) => setClusters(d.clusters || []));
  }, []);

  const allowedWorkerLangs = useMemo(
    () => getAllowedLanguagesForCluster(wCluster),
    [wCluster]
  );

  function handleWorkerClusterChange(nextClusterId: string) {
    setWCluster(nextClusterId);
    const allowed = getAllowedLanguagesForCluster(nextClusterId);
    setWLang((prev) => (allowed.includes(prev) ? prev : allowed[0]));
  }

  async function submitWorker(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const safeLang = allowedWorkerLangs.includes(wLang) ? wLang : allowedWorkerLangs[0];
    const res = await fetch("/api/workers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: wName,
        phone: wPhone,
        clusterId: wCluster,
        preferredLanguage: safeLang,
        primaryTrade: wTrade,
        skills: wSkills,
        experienceYears: wYears,
        experienceTier: wTier,
        dailyRateInr: wRate,
        locality: wLocality,
        itiCertificateId: wIti,
        assistedBy: wAssistedBy || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not onboard worker");
      return;
    }
    setCreatedWorker(data.worker);
  }

  async function submitMsme(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/msmes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: mName,
        udyamId: mUdyam,
        gstNumber: mGst,
        clusterId: mCluster,
        tradeSector: mSector,
        address: mAddress,
        contactPhone: mPhone,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not register MSME");
      return;
    }
    setCreatedMsme(data.msme);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-6">
        <h1 className="text-2xl font-bold text-stone-900">
          Assisted &amp; Self-Serve Onboarding Desk
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Register skilled tradespeople (Bengali/English for West Bengal; Hindi/English for Bihar
          &amp; Jharkhand) and verify MSMEs with Udyam Registration IDs.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTab("worker");
              setError(null);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
              tab === "worker"
                ? "bg-orange-600 text-white"
                : "bg-orange-50 text-stone-700 ring-1 ring-orange-200 hover:bg-orange-100"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            Worker Registration &amp; Skill Passport
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("msme");
              setError(null);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
              tab === "msme"
                ? "bg-orange-600 text-white"
                : "bg-orange-50 text-stone-700 ring-1 ring-orange-200 hover:bg-orange-100"
            }`}
          >
            <Building2 className="h-4 w-4" />
            MSME Udyam Registration
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {tab === "worker" ? (
        <form
          onSubmit={submitWorker}
          className="grid gap-4 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-6 sm:grid-cols-2"
        >
          <div>
            <label className="block text-xs font-semibold text-stone-700">Full Name</label>
            <input
              type="text"
              required
              placeholder="e.g., Suman Halder"
              value={wName}
              onChange={(e) => setWName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">Mobile Number</label>
            <input
              type="text"
              required
              value={wPhone}
              onChange={(e) => setWPhone(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">Industrial Cluster</label>
            <select
              value={wCluster}
              onChange={(e) => handleWorkerClusterChange(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            >
              {clusters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.state})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Preferred Regional Language
            </label>
            <select
              value={allowedWorkerLangs.includes(wLang) ? wLang : allowedWorkerLangs[0]}
              onChange={(e) => setWLang(e.target.value as LanguageCode)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            >
              {allowedWorkerLangs.map((code) => (
                <option key={code} value={code}>
                  {REGIONAL_PACKS[code].label} ({REGIONAL_PACKS[code].nativeLabel})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">Primary Trade</label>
            <input
              type="text"
              required
              value={wTrade}
              onChange={(e) => setWTrade(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Locality / Commute Hub
            </label>
            <input
              type="text"
              required
              value={wLocality}
              onChange={(e) => setWLocality(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700">
              Documented Skills (comma-separated)
            </label>
            <input
              type="text"
              value={wSkills}
              onChange={(e) => setWSkills(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">Experience Yrs</label>
              <input
                type="number"
                min={0}
                value={wYears}
                onChange={(e) => setWYears(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">Tier</label>
              <select
                value={wTier}
                onChange={(e) => setWTier(e.target.value as ExperienceTier)}
                className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-2 py-2 text-sm"
              >
                <option value="Helper">Helper</option>
                <option value="Skilled">Skilled</option>
                <option value="Senior">Senior</option>
                <option value="Master">Master</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">Daily ₹</label>
              <input
                type="number"
                min={300}
                value={wRate}
                onChange={(e) => setWRate(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-2.5 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              ITI / NSDC Certificate ID
            </label>
            <input
              type="text"
              value={wIti}
              onChange={(e) => setWIti(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700">
              Assisted Verification Channel (leave blank for Self-Serve Mobile Queue)
            </label>
            <input
              type="text"
              value={wAssistedBy}
              onChange={(e) => setWAssistedBy(e.target.value)}
              placeholder="e.g., Belur ITI Camp Helpdesk"
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
            >
              Issue Portable Skill Passport
            </button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={submitMsme}
          className="grid gap-4 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-6 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700">
              Enterprise / Workshop Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Bengal Casting & Turning Works"
              value={mName}
              onChange={(e) => setMName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Udyam Registration ID
            </label>
            <input
              type="text"
              required
              placeholder="UDYAM-WB-10-0012345"
              value={mUdyam}
              onChange={(e) => setMUdyam(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">GST Number</label>
            <input
              type="text"
              value={mGst}
              onChange={(e) => setMGst(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">Cluster</label>
            <select
              value={mCluster}
              onChange={(e) => setMCluster(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            >
              {clusters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.state})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">Trade Sector</label>
            <input
              type="text"
              value={mSector}
              onChange={(e) => setMSector(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">Workshop Address</label>
            <input
              type="text"
              required
              value={mAddress}
              onChange={(e) => setMAddress(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">Contact Phone</label>
            <input
              type="text"
              required
              value={mPhone}
              onChange={(e) => setMPhone(e.target.value)}
              className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
            >
              Verify &amp; Register MSME
            </button>
          </div>
        </form>
      )}

      {createdWorker && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-2 font-bold text-emerald-900">
              <CheckCircle2 className="h-5 w-5" />
              Worker Registered &amp; Skill Passport Generated!
            </p>
            <p className="mt-1 text-xs text-emerald-800">
              {createdWorker.name} &bull; Passport Code:{" "}
              <strong className="font-mono">{createdWorker.passportCode}</strong> &bull; Status:{" "}
              {createdWorker.verificationStatus}
            </p>
          </div>
          <Link
            href={`/passport/${createdWorker.passportCode}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
          >
            <Award className="h-4 w-4" />
            Open Skill Passport
          </Link>
        </div>
      )}

      {createdMsme && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-2 font-bold text-emerald-900">
              <CheckCircle2 className="h-5 w-5" />
              MSME Registered ({createdMsme.verified ? "Auto-Verified" : "Queued for DIC"})
            </p>
            <p className="mt-1 text-xs text-emerald-800">
              {createdMsme.name} &bull; {createdMsme.udyamId}
            </p>
          </div>
          <Link
            href="/msme"
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
          >
            Go to MSME Portal
          </Link>
        </div>
      )}
    </div>
  );
}
