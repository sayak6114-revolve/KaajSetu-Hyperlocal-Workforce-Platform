export type LanguageCode = "en" | "bn" | "hi";

export type DialectVariant = "standard" | "maithili_bhojpuri" | "nagpuri_santali";

export type ExperienceTier = "Helper" | "Skilled" | "Senior" | "Master";

export type VerificationStatus = "pending" | "verified" | "flagged";

export type JobStatus = "open" | "matched" | "in_progress" | "completed" | "cancelled";

export type AgreementStatus = "pending_worker_otp" | "active" | "completed" | "disputed";

export type UserRole = "msme" | "worker" | "dic_kiosk";

export interface PriorExperience {
  employer: string;
  role: string;
  years: number;
  location: string;
}

export interface Cluster {
  id: string;
  name: string;
  state: string;
  district: string;
  primaryLanguage: LanguageCode;
  centerLat: number;
  centerLng: number;
  dicOfficeName: string;
  dominantTrades: string[];
}

export interface MSME {
  id: string;
  name: string;
  udyamId: string;
  gstNumber: string;
  clusterId: string;
  tradeSector: string;
  address: string;
  lat: number;
  lng: number;
  contactPhone: string;
  verified: boolean;
  verifiedBy: string;
  trustRating: number;
  totalHires: number;
  createdAt: string;
}

export interface Worker {
  id: string;
  passportCode: string;
  name: string;
  phone: string;
  clusterId: string;
  preferredLanguage: LanguageCode;
  primaryTrade: string;
  skills: string[];
  experienceYears: number;
  experienceTier: ExperienceTier;
  dailyRateInr: number;
  lat: number;
  lng: number;
  locality: string;
  verificationStatus: VerificationStatus;
  verificationSource: string;
  itiCertificateId: string | null;
  nsdcSectorSkill: string | null;
  idProofType: string | null;
  idProofLast4: string | null;
  idDocPreview: string | null;
  priorExperiences: PriorExperience[];
  trustRating: number;
  completedJobsCount: number;
  totalEarningsInr: number;
  passportHash: string;
  unavailableDates: string[];
  createdAt: string;
}

export interface Job {
  id: string;
  msmeId: string;
  msmeName?: string;
  msmeUdyamId?: string;
  msmeVerified?: boolean;
  msmeLat?: number;
  msmeLng?: number;
  clusterId: string;
  title: string;
  requiredTrade: string;
  requiredSkills: string[];
  experienceTier: ExperienceTier;
  workersNeeded: number;
  workersHired: number;
  startDate: string;
  endDate: string;
  durationDays: number;
  dailyWageInr: number;
  radiusKm: number;
  scopeEn: string;
  scopeLocal: string;
  status: JobStatus;
  createdAt: string;
  filledAt: string | null;
}

export interface WorkAgreement {
  id: string;
  agreementCode: string;
  jobId: string;
  clusterId?: string;
  jobTitle?: string;
  msmeId: string;
  msmeName?: string;
  msmeUdyamId?: string;
  workerId: string;
  workerName?: string;
  workerPassportCode?: string;
  workerTrade?: string;
  language: LanguageCode;
  startDate: string;
  endDate: string;
  durationDays: number;
  dailyWageInr: number;
  totalWageInr: number;
  scopeEn: string;
  scopeLocal: string;
  status: AgreementStatus;
  workerOtpVerified: boolean;
  msmeOtpVerified: boolean;
  workerSignedAt: string | null;
  completedAt: string | null;
  msmeRatingForWorker: number | null;
  workerRatingForMsme: number | null;
  employerEndorsement: string | null;
  endorsementOtpCode: string | null;
  createdAt: string;
}

export interface SkillPassportLog {
  id: string;
  workerId: string;
  agreementId: string | null;
  msmeName: string;
  tradeRole: string;
  durationDays: number;
  wageEarnedInr: number;
  rating: number;
  endorsementText: string;
  otpVerifiedStamp: string;
  recordHash: string;
  loggedAt: string;
}

export interface NotificationLog {
  id: string;
  channel: "whatsapp" | "sms" | "kiosk";
  recipientPhone: string;
  recipientName: string;
  language: LanguageCode;
  eventType: string;
  messageBody: string;
  deliveryMode: "live_api" | "sandbox_simulated";
  status: "sent" | "queued";
  createdAt: string;
}

export interface BillingInvoice {
  id: string;
  invoiceCode: string;
  msmeId: string;
  msmeName?: string;
  agreementId: string;
  agreementCode?: string;
  workerName?: string;
  amountInr: number;
  feeTierLabel: string;
  status: "pending" | "paid";
  paymentMethod: string | null;
  transactionRef: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface AuthSession {
  role: UserRole;
  phone: string;
  entityId: string;
  displayName: string;
  verifiedAt: string;
}

export interface MatchedWorker {
  workerId: string;
  passportCode: string;
  name: string;
  primaryTrade: string;
  experienceTier: ExperienceTier;
  experienceYears: number;
  locality: string;
  preferredLanguage: LanguageCode;
  dailyRateInr: number;
  wageDeltaInr: number;
  distanceKm: number;
  trustRating: number;
  completedJobsCount: number;
  verificationStatus: VerificationStatus;
  verificationSource: string;
  matchScore: number;
  breakdown: {
    skillScore: number;
    proximityScore: number;
    availabilityScore: number;
    trustScore: number;
  };
  availability: {
    score: number;
    availableDays: number;
    totalDays: number;
    fullyAvailable: boolean;
    conflicts: string[];
  };
  matchedSkills: string[];
  lat: number;
  lng: number;
}

export interface DistrictAnalytics {
  summary: {
    verifiedWorkers: number;
    pendingWorkers: number;
    activeMsmes: number;
    totalJobs: number;
    matchedOrCompletedJobs: number;
    fillRatePct: number;
    avgVacancyFillHours: number;
    totalEarningsFacilitatedInr: number;
    activeAgreements: number;
    completedAgreements: number;
    facilitationRevenueInr: number;
  };
  pilotTargets: {
    verifiedWorkersTarget: string;
    activeMsmesTarget: string;
    fillRateTarget: string;
    fillTimeTarget: string;
    earningsTargetInr: number;
  };
  byCluster: Array<{
    clusterId: string;
    clusterName: string;
    state: string;
    verifiedWorkers: number;
    msmes: number;
    jobsPosted: number;
    earningsInr: number;
  }>;
  byTrade: Array<{
    trade: string;
    workersAvailable: number;
    openPositions: number;
    avgDailyWageInr: number;
  }>;
}
