import { spawnSync } from "node:child_process";
import path from "node:path";
import { enumerateDateRange, haversineKm } from "./geo";
import { ExperienceTier, Job, MSME, MatchedWorker, Worker } from "./types";

export { enumerateDateRange, haversineKm };

const TIER_RANK: Record<ExperienceTier, number> = {
  Helper: 1,
  Skilled: 2,
  Senior: 3,
  Master: 4,
};

export interface MatchingResult {
  engine: string;
  jobId: string;
  radiusKm: number;
  totalEvaluated: number;
  matchedCount: number;
  matches: MatchedWorker[];
}

function runTypeScriptFallbackMatcher(params: {
  job: Job;
  msme: MSME;
  workers: Worker[];
  requiredDates: string[];
  includeUnverified?: boolean;
}): MatchingResult {
  const { job, msme, workers, requiredDates, includeUnverified = false } = params;
  const maxRadius = job.radiusKm || 10;
  const matches: MatchedWorker[] = [];

  for (const worker of workers) {
    if (!includeUnverified && worker.verificationStatus !== "verified") {
      continue;
    }

    const distKm = haversineKm(msme.lat, msme.lng, worker.lat, worker.lng);
    if (distKm > maxRadius) {
      continue;
    }

    const jobTrade = job.requiredTrade.trim().toLowerCase();
    const workerTrade = worker.primaryTrade.trim().toLowerCase();
    const tradeExact =
      jobTrade === workerTrade ||
      jobTrade.includes(workerTrade) ||
      workerTrade.includes(jobTrade);

    const reqSkills = new Set(job.requiredSkills.map((s) => s.trim().toLowerCase()).filter(Boolean));
    const workerSkills = new Set(worker.skills.map((s) => s.trim().toLowerCase()).filter(Boolean));

    const matchedSkills = Array.from(reqSkills).filter((s) => workerSkills.has(s));
    const overlapRatio = reqSkills.size > 0 ? matchedSkills.length / reqSkills.size : tradeExact ? 1 : 0.4;

    if (!tradeExact && overlapRatio === 0) {
      continue;
    }

    const reqTier = TIER_RANK[job.experienceTier] ?? 2;
    const workerTier = TIER_RANK[worker.experienceTier] ?? 2;
    const tierOk = workerTier >= reqTier;

    let skillScore = 0;
    if (tradeExact) skillScore += 20;
    else if (overlapRatio > 0) skillScore += 10;
    skillScore += overlapRatio * 15;
    skillScore += tierOk ? 5 : 2;
    skillScore = Math.round(Math.min(skillScore, 40) * 10) / 10;

    const busySet = new Set(worker.unavailableDates);
    const conflicts = requiredDates.filter((d) => busySet.has(d));
    const freeDays = requiredDates.length - conflicts.length;
    const availRatio = requiredDates.length > 0 ? freeDays / requiredDates.length : 1;
    const availabilityScore = Math.round(availRatio * 25 * 10) / 10;
    const fullyAvailable = conflicts.length === 0;

    const proximityScore =
      Math.round(Math.max(0, (1 - distKm / Math.max(maxRadius, 1)) * 20 + 5) * 10) / 10;
    const trustScore =
      Math.round(
        Math.min(10, (worker.trustRating / 5) * 7 + Math.min(worker.completedJobsCount, 6) * 0.5) * 10
      ) / 10;

    let totalScore = skillScore + availabilityScore + proximityScore + trustScore;
    if (!fullyAvailable) {
      totalScore *= 0.65;
    }

    matches.push({
      workerId: worker.id,
      passportCode: worker.passportCode,
      name: worker.name,
      primaryTrade: worker.primaryTrade,
      experienceTier: worker.experienceTier,
      experienceYears: worker.experienceYears,
      locality: worker.locality,
      preferredLanguage: worker.preferredLanguage,
      dailyRateInr: worker.dailyRateInr,
      wageDeltaInr: worker.dailyRateInr - job.dailyWageInr,
      distanceKm: Math.round(distKm * 100) / 100,
      trustRating: worker.trustRating,
      completedJobsCount: worker.completedJobsCount,
      verificationStatus: worker.verificationStatus,
      verificationSource: worker.verificationSource,
      matchScore: Math.round(Math.min(totalScore, 100) * 10) / 10,
      breakdown: {
        skillScore,
        proximityScore,
        availabilityScore,
        trustScore,
      },
      availability: {
        score: availabilityScore,
        availableDays: freeDays,
        totalDays: requiredDates.length,
        fullyAvailable,
        conflicts,
      },
      matchedSkills,
      lat: worker.lat,
      lng: worker.lng,
    });
  }

  matches.sort((a, b) => {
    if (a.availability.fullyAvailable !== b.availability.fullyAvailable) {
      return a.availability.fullyAvailable ? -1 : 1;
    }
    return b.matchScore - a.matchScore;
  });

  return {
    engine: "karmareturns-matcher-ts-parity",
    jobId: job.id,
    radiusKm: maxRadius,
    totalEvaluated: workers.length,
    matchedCount: matches.length,
    matches,
  };
}

/**
 * Execute the Python matching engine when Python is available on the host,
 * with automatic parity fallback to the TypeScript matching engine so deployments
 * never fail on hosts without a Python runtime.
 */
export function runMatchingEngine(params: {
  job: Job;
  msme: MSME;
  workers: Worker[];
  includeUnverified?: boolean;
}): MatchingResult {
  const requiredDates = enumerateDateRange(params.job.startDate, params.job.endDate);
  const payload = {
    job: params.job,
    msme: params.msme,
    workers: params.workers,
    requiredDates,
    includeUnverified: Boolean(params.includeUnverified),
  };

  const scriptPath = path.join(process.cwd(), "matching-engine", "matcher.py");
  const candidates = process.platform === "win32" ? ["python", "py"] : ["python3", "python"];

  for (const cmd of candidates) {
    try {
      const args = cmd === "py" ? ["-3", scriptPath] : [scriptPath];
      const proc = spawnSync(cmd, args, {
        input: JSON.stringify(payload),
        encoding: "utf-8",
        timeout: 3000,
      });
      if (proc.status === 0 && proc.stdout) {
        const parsed = JSON.parse(proc.stdout) as MatchingResult;
        if (Array.isArray(parsed.matches)) {
          return parsed;
        }
      }
    } catch {
      // Fall through to next candidate or deterministic TS parity engine
    }
  }

  return runTypeScriptFallbackMatcher({
    ...params,
    requiredDates,
  });
}
