import type { LanguageCode } from "./types";
import { BN_TRANSLATIONS } from "./translations/bn";
import { EN_TRANSLATIONS } from "./translations/en";
import { HI_TRANSLATIONS } from "./translations/hi";
import type { TranslationDictionary } from "./translations/types";

export type { TranslationDictionary };

export const SUPPORTED_LANGUAGES: LanguageCode[] = ["en", "bn", "hi"];
export const LANGUAGE_STORAGE_KEY = "kaajsetu_lang";
export const LANGUAGE_COOKIE_NAME = "kaajsetu_lang";

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: EN_TRANSLATIONS,
  bn: BN_TRANSLATIONS,
  hi: HI_TRANSLATIONS,
};

export const LANGUAGE_LABELS: Record<LanguageCode, { label: string; nativeLabel: string; speechLocale: string }> = {
  en: { label: "English", nativeLabel: "English", speechLocale: "en-IN" },
  bn: { label: "Bengali", nativeLabel: "বাংলা", speechLocale: "bn-IN" },
  hi: { label: "Hindi", nativeLabel: "हिन्दी", speechLocale: "hi-IN" },
};

export function isSupportedLanguage(val: unknown): val is LanguageCode {
  return val === "en" || val === "bn" || val === "hi";
}

export function translate(
  lang: LanguageCode,
  key: string,
  vars?: Record<string, string | number>
): string {
  const dict = TRANSLATIONS[lang] ?? TRANSLATIONS.en;
  const parts = key.split(".");
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      current = undefined;
      break;
    }
  }
  let text = typeof current === "string" ? current : key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

/**
 * All 3 supported languages are available across every cluster and onboarding form.
 * Regional default prioritizes Bengali for WB and Hindi for Bihar & Jharkhand.
 */
export function getAllowedLanguagesForCluster(clusterIdOrCode?: string): LanguageCode[] {
  const val = (clusterIdOrCode || "").toLowerCase();
  if (
    val.includes("bhagalpur") ||
    val.includes("adityapur") ||
    val.includes("bihar") ||
    val.includes("jharkhand") ||
    val.includes("-br-") ||
    val.includes("-jh-")
  ) {
    return ["hi", "en", "bn"];
  }
  return ["bn", "hi", "en"];
}

export function getDefaultRegionalLanguage(clusterIdOrCode?: string): LanguageCode {
  return getAllowedLanguagesForCluster(clusterIdOrCode)[0];
}

export interface RegionalPack {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  speechLocale: string;
  workerPortalTitle: string;
  workerSubtitle: string;
  msmePortalTitle: string;
  msmePortalSubtitle: string;
  postRequirementBtn: string;
  matchedWorkersHeading: string;
  issueWorkOrderBtn: string;
  nearbyJobsHeading: string;
  instantAlertBadge: string;
  oneTapAccept: string;
  acceptWithOtp: string;
  listenPrompt: string;
  availabilityHeading: string;
  availabilityHint: string;
  freeLabel: string;
  busyLabel: string;
  agreementsHeading: string;
  signAgreementOtp: string;
  rateEmployer: string;
  viewPassport: string;
  dailyWageLabel: string;
  daysLabel: string;
  kmAwayLabel: string;
  verifiedMsmeBadge: string;
  totalValueLabel: string;
  whatsappAlertPreview: string;
  agreementTermsTitle: string;
  agreementGuarantee: string;
}

function buildPack(code: LanguageCode): RegionalPack {
  const d = TRANSLATIONS[code];
  const meta = LANGUAGE_LABELS[code];
  return {
    code,
    label: meta.label,
    nativeLabel: meta.nativeLabel,
    speechLocale: meta.speechLocale,
    workerPortalTitle: d.worker.portalTitle,
    workerSubtitle: d.worker.portalSubtitle,
    msmePortalTitle: d.msme.portalTitle,
    msmePortalSubtitle: d.msme.portalSubtitle,
    postRequirementBtn: d.msme.postRequirement,
    matchedWorkersHeading: d.msme.matchedWorkersHeading,
    issueWorkOrderBtn: d.msme.issueWorkOrder,
    nearbyJobsHeading: d.worker.nearbyJobsHeading,
    instantAlertBadge: d.worker.instantAlert,
    oneTapAccept: d.worker.oneTapAccept,
    acceptWithOtp: d.worker.acceptWithOtp,
    listenPrompt: d.worker.listenGuide,
    availabilityHeading: d.worker.availabilityHeading,
    availabilityHint: d.worker.availabilityHint,
    freeLabel: d.worker.freeSlot,
    busyLabel: d.worker.busySlot,
    agreementsHeading: d.worker.agreementsHeading,
    signAgreementOtp: d.agreement.signBtn,
    rateEmployer: d.worker.rateEmployer,
    viewPassport: d.worker.openPassport,
    dailyWageLabel: d.agreement.dailyWageLabel,
    daysLabel: d.common.days,
    kmAwayLabel: d.common.kmAway,
    verifiedMsmeBadge: d.worker.verifiedMsme,
    totalValueLabel: d.agreement.totalValueLabel,
    whatsappAlertPreview: d.worker.offlineBadge,
    agreementTermsTitle: d.agreement.modalTitle,
    agreementGuarantee: d.agreement.guaranteeLabel,
  };
}

export const REGIONAL_PACKS: Record<LanguageCode, RegionalPack> = {
  en: buildPack("en"),
  bn: buildPack("bn"),
  hi: buildPack("hi"),
};

export function formatJobVoiceSummary(params: {
  lang: LanguageCode;
  title: string;
  msmeName: string;
  dailyWageInr: number;
  durationDays: number;
  distanceKm: number;
}): string {
  const { lang, title, msmeName, dailyWageInr, durationDays, distanceKm } = params;
  if (lang === "bn") {
    return `নতুন কাজের সুযোগ: ${msmeName}-এ ${title}। দূরত্ব ${distanceKm} কিলোমিটার। সময়কাল ${durationDays} দিন, দৈনিক মজুরি ${dailyWageInr} টাকা। কাজটি গ্রহণ করতে কমলা বোতামে ট্যাপ করুন।`;
  }
  if (lang === "hi") {
    return `नया काम उपलब्ध है: ${msmeName} में ${title}। दूरी ${distanceKm} किलोमीटर। अवधि ${durationDays} दिन, दैनिक मजदूरी ${dailyWageInr} रुपये। स्वीकार करने के लिए केसरिया बटन पर टैप करें।`;
  }
  return `New local job alert: ${title} at ${msmeName}, ${distanceKm} kilometers away. Duration ${durationDays} days at ${dailyWageInr} rupees per day. Tap accept to confirm.`;
}
