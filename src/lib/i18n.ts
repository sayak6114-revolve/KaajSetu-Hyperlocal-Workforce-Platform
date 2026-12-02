import { LanguageCode } from "./types";

export interface RegionalPack {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  speechLocale: string;
  workerPortalTitle: string;
  workerSubtitle: string;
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

export const REGIONAL_PACKS: Record<LanguageCode, RegionalPack> = {
  en: {
    code: "en",
    label: "English",
    nativeLabel: "English",
    speechLocale: "en-IN",
    workerPortalTitle: "KaajSetu Worker App",
    workerSubtitle: "Verified local MSME jobs within your daily commute",
    nearbyJobsHeading: "Nearby Verified Jobs",
    instantAlertBadge: "Instant Hyperlocal Alert",
    oneTapAccept: "One-Tap Accept",
    acceptWithOtp: "Accept & Sign with OTP",
    listenPrompt: "Listen (Voice Guide)",
    availabilityHeading: "Real-Time Availability Calendar",
    availabilityHint: "Tap any date to mark Free or Busy so MSMEs only see open slots",
    freeLabel: "Free",
    busyLabel: "Busy",
    agreementsHeading: "Digital Work Agreements",
    signAgreementOtp: "Confirm via OTP",
    rateEmployer: "Rate MSME & Complete",
    viewPassport: "Open Skill Passport",
    dailyWageLabel: "Daily Wage",
    daysLabel: "days",
    kmAwayLabel: "km away",
    verifiedMsmeBadge: "Udyam Verified MSME",
    totalValueLabel: "Total Contract Value",
    whatsappAlertPreview: "WhatsApp / Kiosk Alert",
    agreementTermsTitle: "Bilingual Digital Work Order",
    agreementGuarantee: "Protected wage terms, documented duration, and Skill Passport credit upon sign-off.",
  },
  bn: {
    code: "bn",
    label: "Bengali",
    nativeLabel: "বাংলা",
    speechLocale: "bn-IN",
    workerPortalTitle: "কাজসেতু কর্মী অ্যাপ",
    workerSubtitle: "আপনার এলাকার যাচাইকৃত এমএসএমই কারখানায় কাজের সুযোগ",
    nearbyJobsHeading: "কাছাকাছি যাচাইকৃত কাজ",
    instantAlertBadge: "তাৎক্ষণিক কাজের বার্তা",
    oneTapAccept: "এক ট্যাপে কাজ গ্রহণ করুন",
    acceptWithOtp: "ওটিপি দিয়ে সম্মতি দিন",
    listenPrompt: "শুনুন (ভয়েস গাইড)",
    availabilityHeading: "রিয়েল-টাইম কাজের ক্যালেন্ডার",
    availabilityHint: "কোন তারিখে আপনি কাজ করতে পারবেন তা ট্যাপ করে নির্বাচন করুন",
    freeLabel: "উপলব্ধ",
    busyLabel: "ব্যস্ত",
    agreementsHeading: "ডিজিটাল কাজের চুক্তিপত্র",
    signAgreementOtp: "ওটিপি দিয়ে স্বাক্ষর করুন",
    rateEmployer: "মালিককে রেটিং দিন",
    viewPassport: "স্কিল পাসপোর্ট দেখুন",
    dailyWageLabel: "দৈনিক মজুরি",
    daysLabel: "দিন",
    kmAwayLabel: "কিমি দূরে",
    verifiedMsmeBadge: "উদ্যম যাচাইকৃত কারখানা",
    totalValueLabel: "মোট চুক্তির মূল্য",
    whatsappAlertPreview: "হোয়াটসঅ্যাপ / কিয়স্ক সতর্কতা",
    agreementTermsTitle: "দ্বিভাষিক ডিজিটাল কাজের চুক্তি",
    agreementGuarantee: "নিরাপদ দৈনিক মজুরি, নির্দিষ্ট সময়সীমা এবং কাজ শেষে স্কিল পাসপোর্ট আপডেট।",
  },
  hi: {
    code: "hi",
    label: "Hindi",
    nativeLabel: "हिन्दी",
    speechLocale: "hi-IN",
    workerPortalTitle: "काजसेतु कामगार ऐप",
    workerSubtitle: "आपके नजदीकी सत्यापित एमएसएमई कारखानों में स्थानीय काम",
    nearbyJobsHeading: "नजदीकी सत्यापित काम",
    instantAlertBadge: "तुरंत स्थानीय अलर्ट",
    oneTapAccept: "एक टैप में स्वीकार करें",
    acceptWithOtp: "ओटीपी से सहमति दें",
    listenPrompt: "सुनें (वॉइस गाइड)",
    availabilityHeading: "रीयल-टाइम उपलब्धता कैलेंडर",
    availabilityHint: "जिस तारीख को आप उपलब्ध हैं या व्यस्त हैं, उसे टैप करके चुनें",
    freeLabel: "उपलब्ध",
    busyLabel: "व्यस्त",
    agreementsHeading: "डिजिटल कार्य अनुबंध",
    signAgreementOtp: "ओटीपी से पुष्टि करें",
    rateEmployer: "नियोक्ता को रेटिंग दें",
    viewPassport: "स्किल पासपोर्ट खोलें",
    dailyWageLabel: "दैनिक मजदूरी",
    daysLabel: "दिन",
    kmAwayLabel: "किमी दूर",
    verifiedMsmeBadge: "उद्यम सत्यापित एमएसएमई",
    totalValueLabel: "कुल अनुबंध राशि",
    whatsappAlertPreview: "व्हाट्सऐप / कियोस्क अलर्ट",
    agreementTermsTitle: "द्विभाषी डिजिटल कार्य आदेश",
    agreementGuarantee: "तय दैनिक मजदूरी, स्पष्ट कार्य अवधि और काम पूरा होने पर स्किल पासपोर्ट प्रमाण।",
  },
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
    return `নতুন কাজের সুযোগ: ${msmeName}-এ ${title}। দূরত্ব ${distanceKm} কিলোমিটার। সময়কাল ${durationDays} দিন, দৈনিক মজুরি ${dailyWageInr} টাকা। কাজটি গ্রহণ করতে সবুজ বোতামে ট্যাপ করুন।`;
  }
  if (lang === "hi") {
    return `नया काम उपलब्ध है: ${msmeName} में ${title}। दूरी ${distanceKm} किलोमीटर। अवधि ${durationDays} दिन, दैनिक मजदूरी ${dailyWageInr} रुपये। स्वीकार करने के लिए हरे बटन पर टैप करें।`;
  }
  return `New local job alert: ${title} at ${msmeName}, ${distanceKm} kilometers away. Duration ${durationDays} days at ${dailyWageInr} rupees per day. Tap accept to confirm.`;
}
