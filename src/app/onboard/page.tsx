"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Award, Building2, CheckCircle2, FileUp, Plus, Trash2, UserPlus } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  getDefaultRegionalLanguage,
  LANGUAGE_LABELS,
  SUPPORTED_LANGUAGES,
} from "@/lib/i18n";
import {
  Cluster,
  ExperienceTier,
  LanguageCode,
  MSME,
  PriorExperience,
  Worker,
} from "@/lib/types";

export default function OnboardingPage() {
  const { lang, t } = useLanguage();
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [tab, setTab] = useState<"worker" | "msme">("worker");

  // Worker form (blank by default)
  const [wName, setWName] = useState("");
  const [wPhone, setWPhone] = useState("");
  const [wCluster, setWCluster] = useState("howrah-eng");
  const [wLang, setWLang] = useState<LanguageCode>(lang);
  const [wTrade, setWTrade] = useState("");
  const [wSkills, setWSkills] = useState("");
  const [wYears, setWYears] = useState("");
  const [wTier, setWTier] = useState<ExperienceTier>("Skilled");
  const [wRate, setWRate] = useState("");
  const [wLocality, setWLocality] = useState("");
  const [wIti, setWIti] = useState("");
  const [wIdType, setWIdType] = useState("Aadhaar");
  const [wIdLast4, setWIdLast4] = useState("");
  const [wDocPreview, setWDocPreview] = useState<string>("");
  const [priorExperiences, setPriorExperiences] = useState<PriorExperience[]>([]);
  const [wAssistedBy, setWAssistedBy] = useState("");
  const [createdWorker, setCreatedWorker] = useState<Worker | null>(null);

  // MSME form (blank by default)
  const [mName, setMName] = useState("");
  const [mUdyam, setMUdyam] = useState("");
  const [mGst, setMGst] = useState("");
  const [mCluster, setMCluster] = useState("howrah-eng");
  const [mSector, setMSector] = useState("");
  const [mAddress, setMAddress] = useState("");
  const [mPhone, setMPhone] = useState("");
  const [createdMsme, setCreatedMsme] = useState<MSME | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/clusters")
      .then((r) => r.json())
      .then((d) => setClusters(d.clusters || []));
  }, []);

  function handleWorkerClusterChange(nextClusterId: string) {
    setWCluster(nextClusterId);
    setWLang((prev) => prev || getDefaultRegionalLanguage(nextClusterId));
  }

  function handleDocUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setWDocPreview(reader.result.slice(0, 120000));
      }
    };
    reader.readAsDataURL(file);
  }

  async function submitWorker(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/workers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: wName,
        phone: wPhone,
        clusterId: wCluster,
        preferredLanguage: wLang,
        primaryTrade: wTrade,
        skills: wSkills,
        experienceYears: Number(wYears || 0),
        experienceTier: wTier,
        dailyRateInr: Number(wRate || 650),
        locality: wLocality,
        itiCertificateId: wIti,
        idProofType: wIdType,
        idProofLast4: wIdLast4,
        idDocPreview: wDocPreview || undefined,
        priorExperiences: priorExperiences.filter((p) => p.employer.trim()),
        assistedBy: wAssistedBy || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed");
      return;
    }
    setCreatedWorker(data.worker);
    setWName("");
    setWPhone("");
    setWTrade("");
    setWSkills("");
    setWYears("");
    setWRate("");
    setWLocality("");
    setWIti("");
    setWIdLast4("");
    setWDocPreview("");
    setPriorExperiences([]);
    setWAssistedBy("");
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
      setError(data.error || "Failed");
      return;
    }
    setCreatedMsme(data.msme);
    setMName("");
    setMUdyam("");
    setMGst("");
    setMSector("");
    setMAddress("");
    setMPhone("");
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-6 dark:border-stone-800 dark:bg-stone-900">
        <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">{t("onboard.title")}</h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{t("onboard.subtitle")}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTab("worker");
              setError(null);
            }}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
              tab === "worker"
                ? "bg-orange-600 text-white"
                : "bg-orange-50 text-stone-700 ring-1 ring-orange-200 hover:bg-orange-100 dark:bg-stone-800 dark:text-stone-200 dark:ring-stone-700 dark:hover:bg-stone-700"
            }`}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {t("onboard.workerTab")}
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("msme");
              setError(null);
            }}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
              tab === "msme"
                ? "bg-orange-600 text-white"
                : "bg-orange-50 text-stone-700 ring-1 ring-orange-200 hover:bg-orange-100 dark:bg-stone-800 dark:text-stone-200 dark:ring-stone-700 dark:hover:bg-stone-700"
            }`}
          >
            <Building2 className="h-4 w-4" aria-hidden="true" />
            {t("onboard.msmeTab")}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {tab === "worker" ? (
        <form
          onSubmit={submitWorker}
          className="grid gap-4 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-6 sm:grid-cols-2 dark:border-stone-800 dark:bg-stone-900"
        >
          <div>
            <label htmlFor="onb-name" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.fullNameLabel")}
            </label>
            <input
              id="onb-name"
              type="text"
              required
              placeholder="Suman Halder"
              value={wName}
              onChange={(e) => setWName(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div>
            <label htmlFor="onb-phone" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.phoneLabel")}
            </label>
            <input
              id="onb-phone"
              type="text"
              required
              placeholder="+91-98300-00000"
              value={wPhone}
              onChange={(e) => setWPhone(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div>
            <label htmlFor="onb-cluster" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.clusterLabel")}
            </label>
            <select
              id="onb-cluster"
              value={wCluster}
              onChange={(e) => handleWorkerClusterChange(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            >
              {clusters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.state})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="onb-lang" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.languageLabel")}
            </label>
            <select
              id="onb-lang"
              value={wLang}
              onChange={(e) => setWLang(e.target.value as LanguageCode)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            >
              {SUPPORTED_LANGUAGES.map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_LABELS[code].nativeLabel} ({LANGUAGE_LABELS[code].label})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="onb-trade" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.primaryTradeLabel")}
            </label>
            <input
              id="onb-trade"
              type="text"
              required
              placeholder="Machine Operator"
              value={wTrade}
              onChange={(e) => setWTrade(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div>
            <label htmlFor="onb-locality" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.localityLabel")}
            </label>
            <input
              id="onb-locality"
              type="text"
              required
              placeholder="Baltikuri, Howrah"
              value={wLocality}
              onChange={(e) => setWLocality(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="onb-skills" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.skillsLabel")}
            </label>
            <input
              id="onb-skills"
              type="text"
              placeholder="Lathe Machine, Drilling & Boring, Vernier Caliper"
              value={wSkills}
              onChange={(e) => setWSkills(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="onb-years" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                {t("onboard.experienceYearsLabel")}
              </label>
              <input
                id="onb-years"
                type="number"
                min={0}
                placeholder="4"
                value={wYears}
                onChange={(e) => setWYears(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-2.5 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
            <div>
              <label htmlFor="onb-tier" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                {t("onboard.tierLabel")}
              </label>
              <select
                id="onb-tier"
                value={wTier}
                onChange={(e) => setWTier(e.target.value as ExperienceTier)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-2 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              >
                <option value="Helper">Helper</option>
                <option value="Skilled">Skilled</option>
                <option value="Senior">Senior</option>
                <option value="Master">Master</option>
              </select>
            </div>
            <div>
              <label htmlFor="onb-rate" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                {t("onboard.dailyRateLabel")}
              </label>
              <input
                id="onb-rate"
                type="number"
                min={300}
                placeholder="680"
                value={wRate}
                onChange={(e) => setWRate(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-2.5 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="onb-iti" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.itiCertLabel")}
            </label>
            <input
              id="onb-iti"
              type="text"
              placeholder="ITI-WB-HWH-2023-0001"
              value={wIti}
              onChange={(e) => setWIti(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          <div>
            <label htmlFor="onb-id4" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.idProofLabel")}
            </label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <select
                aria-label={t("onboard.idProofLabel")}
                value={wIdType}
                onChange={(e) => setWIdType(e.target.value)}
                className="min-h-[44px] rounded-lg border border-orange-200 bg-white px-2.5 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              >
                <option value="Aadhaar">Aadhaar</option>
                <option value="e-Shram Card">e-Shram Card</option>
                <option value="Voter ID">Voter ID</option>
                <option value="PAN">PAN</option>
              </select>
              <input
                id="onb-id4"
                type="text"
                maxLength={4}
                placeholder="4821"
                value={wIdLast4}
                onChange={(e) => setWIdLast4(e.target.value)}
                className="min-h-[44px] rounded-lg border border-orange-200 bg-white px-3 py-2 font-mono text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.uploadDocLabel")} {t("common.optional")}
            </span>
            <label className="mt-1 flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-dashed border-orange-300 bg-orange-50/40 px-3 py-2 text-xs font-semibold text-orange-900 hover:bg-orange-50 dark:border-stone-700 dark:bg-stone-800/60 dark:text-orange-300 dark:hover:bg-stone-800">
              <FileUp className="h-4 w-4 text-orange-700 dark:text-orange-400" aria-hidden="true" />
              {wDocPreview ? t("onboard.uploadDocAttached") : t("onboard.uploadDocChoose")}
              <input
                type="file"
                accept="image/*"
                onChange={handleDocUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="space-y-2 rounded-xl border border-orange-200 bg-orange-50/40 p-4 sm:col-span-2 dark:border-stone-800 dark:bg-stone-800/50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-800 dark:text-stone-200">
                {t("onboard.priorExpHeading")}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPriorExperiences((prev) => [
                    ...prev,
                    { employer: "", role: "", years: 1, location: "" },
                  ])
                }
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-orange-800 ring-1 ring-orange-200 dark:bg-stone-800 dark:text-orange-300 dark:ring-stone-700"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {t("onboard.addEmployer")}
              </button>
            </div>
            {priorExperiences.length === 0 ? (
              <p className="text-xs text-stone-500 dark:text-stone-400">{t("onboard.noPriorExp")}</p>
            ) : (
              priorExperiences.map((exp, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    placeholder={t("onboard.employerPlaceholder")}
                    value={exp.employer}
                    onChange={(e) => {
                      const copy = [...priorExperiences];
                      copy[idx] = { ...copy[idx], employer: e.target.value };
                      setPriorExperiences(copy);
                    }}
                    className="min-h-[40px] rounded-lg border border-orange-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 sm:col-span-4"
                  />
                  <input
                    type="text"
                    placeholder={t("onboard.rolePlaceholder")}
                    value={exp.role}
                    onChange={(e) => {
                      const copy = [...priorExperiences];
                      copy[idx] = { ...copy[idx], role: e.target.value };
                      setPriorExperiences(copy);
                    }}
                    className="min-h-[40px] rounded-lg border border-orange-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 sm:col-span-3"
                  />
                  <input
                    type="text"
                    placeholder={t("onboard.locationPlaceholder")}
                    value={exp.location}
                    onChange={(e) => {
                      const copy = [...priorExperiences];
                      copy[idx] = { ...copy[idx], location: e.target.value };
                      setPriorExperiences(copy);
                    }}
                    className="min-h-[40px] rounded-lg border border-orange-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 sm:col-span-3"
                  />
                  <div className="flex gap-1 sm:col-span-2">
                    <input
                      type="number"
                      min={0}
                      value={exp.years}
                      onChange={(e) => {
                        const copy = [...priorExperiences];
                        copy[idx] = { ...copy[idx], years: Number(e.target.value) };
                        setPriorExperiences(copy);
                      }}
                      className="min-h-[40px] w-full rounded-lg border border-orange-200 bg-white px-2 py-1.5 text-xs text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPriorExperiences((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="rounded-lg p-1.5 text-stone-400 hover:text-rose-600"
                      aria-label={t("common.cancel")}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="onb-assisted" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.assistedByLabel")} {t("common.optional")}
            </label>
            <input
              id="onb-assisted"
              type="text"
              value={wAssistedBy}
              onChange={(e) => setWAssistedBy(e.target.value)}
              placeholder="Belur ITI Camp Helpdesk"
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
            >
              {t("onboard.submitWorkerBtn")}
            </button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={submitMsme}
          className="grid gap-4 rounded-2xl border border-orange-200 bg-[#FFFDF9] p-6 sm:grid-cols-2 dark:border-stone-800 dark:bg-stone-900"
        >
          <div className="sm:col-span-2">
            <label htmlFor="msme-name" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.msmeNameLabel")}
            </label>
            <input
              id="msme-name"
              type="text"
              required
              placeholder="Bengal Casting & Turning Works"
              value={mName}
              onChange={(e) => setMName(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div>
            <label htmlFor="msme-udyam" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.udyamLabel")}
            </label>
            <input
              id="msme-udyam"
              type="text"
              required
              placeholder="UDYAM-WB-10-0012345"
              value={mUdyam}
              onChange={(e) => setMUdyam(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 font-mono text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div>
            <label htmlFor="msme-gst" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.gstLabel")}
            </label>
            <input
              id="msme-gst"
              type="text"
              placeholder="19AABCM0000A1Z5"
              value={mGst}
              onChange={(e) => setMGst(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 font-mono text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div>
            <label htmlFor="msme-cluster" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.clusterLabel")}
            </label>
            <select
              id="msme-cluster"
              value={mCluster}
              onChange={(e) => setMCluster(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            >
              {clusters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.state})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="msme-sector" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.tradeSectorLabel")}
            </label>
            <input
              id="msme-sector"
              type="text"
              placeholder="Light Engineering & Fabrication"
              value={mSector}
              onChange={(e) => setMSector(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div>
            <label htmlFor="msme-address" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.addressLabel")}
            </label>
            <input
              id="msme-address"
              type="text"
              required
              placeholder="Plot 14, Baltikuri Industrial Estate"
              value={mAddress}
              onChange={(e) => setMAddress(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div>
            <label htmlFor="msme-phone" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("onboard.contactPhoneLabel")}
            </label>
            <input
              id="msme-phone"
              type="text"
              required
              placeholder="+91-98310-00000"
              value={mPhone}
              onChange={(e) => setMPhone(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
            >
              {t("onboard.submitMsmeBtn")}
            </button>
          </div>
        </form>
      )}

      {createdWorker && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center dark:border-emerald-800/60 dark:bg-emerald-950/40">
          <div>
            <p className="flex items-center gap-2 font-bold text-emerald-900 dark:text-emerald-200">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              {t("onboard.workerSuccessTitle")}
            </p>
            <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-300">
              {createdWorker.name} &bull;{" "}
              <strong className="font-mono">{createdWorker.passportCode}</strong> &bull;{" "}
              {createdWorker.verificationStatus}
            </p>
          </div>
          <Link
            href={`/passport/${createdWorker.passportCode}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            {t("onboard.openSkillPassport")}
          </Link>
        </div>
      )}

      {createdMsme && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center dark:border-emerald-800/60 dark:bg-emerald-950/40">
          <div>
            <p className="flex items-center gap-2 font-bold text-emerald-900 dark:text-emerald-200">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              {t("onboard.msmeSuccessTitle")} (
              {createdMsme.verified ? t("common.verified") : t("common.pending")})
            </p>
            <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-300">
              {createdMsme.name} &bull; {createdMsme.udyamId}
            </p>
          </div>
          <Link
            href="/msme"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
          >
            {t("onboard.goToMsmePortal")}
          </Link>
        </div>
      )}
    </div>
  );
}
