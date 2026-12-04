#!/usr/bin/env python3
"""
KarmaReturns Multi-Factor Hyperlocal Matching Engine (Python)

Scores and ranks verified skilled workers against an MSME job requirement across:
1. Hyperlocal geospatial proximity (Haversine distance within 2-15 km cluster radius)
2. Verified trade & skill tag alignment + experience tier compatibility
3. Real-time date-range calendar availability (100% overlap or partial match info)
4. Mutual trust rating & completed KarmaReturns Skill Passport history

Supports two execution modes:
- CLI stdin/stdout JSON mode: python matcher.py < payload.json
- HTTP microservice mode:     python matcher.py --serve 8001
"""

from __future__ import annotations

import json
import math
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from typing import Any, Dict, List

TIER_RANK = {
    "Helper": 1,
    "Skilled": 2,
    "Senior": 3,
    "Master": 4,
}


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate great-circle distance in kilometers between two coordinates."""
    r = 6371.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lng2 - lng1)

    a = (
        math.sin(d_phi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2.0) ** 2
    )
    return 2.0 * r * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))


def compute_skill_score(job: Dict[str, Any], worker: Dict[str, Any]) -> Dict[str, Any]:
    """Compute trade, skill overlap, and experience tier compatibility (0-40 pts)."""
    job_trade = str(job.get("requiredTrade", "")).strip().lower()
    worker_trade = str(worker.get("primaryTrade", "")).strip().lower()
    trade_exact = job_trade == worker_trade or job_trade in worker_trade or worker_trade in job_trade

    req_skills = {str(s).strip().lower() for s in job.get("requiredSkills", []) if s}
    worker_skills = {str(s).strip().lower() for s in worker.get("skills", []) if s}

    if req_skills:
        matched_skills = sorted(req_skills.intersection(worker_skills))
        overlap_ratio = len(matched_skills) / len(req_skills)
    else:
        matched_skills = []
        overlap_ratio = 1.0 if trade_exact else 0.4

    req_tier = TIER_RANK.get(str(job.get("experienceTier", "Skilled")), 2)
    worker_tier = TIER_RANK.get(str(worker.get("experienceTier", "Skilled")), 2)
    tier_ok = worker_tier >= req_tier

    score = 0.0
    if trade_exact:
        score += 20.0
    elif overlap_ratio > 0:
        score += 10.0
    score += overlap_ratio * 15.0
    score += 5.0 if tier_ok else 2.0

    return {
        "score": round(min(score, 40.0), 1),
        "tradeExact": trade_exact,
        "matchedSkills": matched_skills,
        "skillOverlapPct": round(overlap_ratio * 100),
        "tierCompatible": tier_ok,
    }


def compute_availability_score(
    required_dates: List[str], unavailable_dates: List[str]
) -> Dict[str, Any]:
    """Check worker's real-time calendar availability across required project dates (0-25 pts)."""
    if not required_dates:
        return {"score": 25.0, "availableDays": 0, "totalDays": 0, "fullyAvailable": True, "conflicts": []}

    busy = set(unavailable_dates)
    conflicts = [d for d in required_dates if d in busy]
    free_days = len(required_dates) - len(conflicts)
    ratio = free_days / len(required_dates)

    return {
        "score": round(ratio * 25.0, 1),
        "availableDays": free_days,
        "totalDays": len(required_dates),
        "fullyAvailable": len(conflicts) == 0,
        "conflicts": conflicts,
    }


def match_workers(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Run multi-factor matching across candidate workers for a single job requirement."""
    job = payload["job"]
    msme = payload["msme"]
    workers = payload.get("workers", [])
    required_dates = payload.get("requiredDates", [])
    max_radius = float(job.get("radiusKm", 10))
    include_unverified = bool(payload.get("includeUnverified", False))

    results: List[Dict[str, Any]] = []

    for worker in workers:
        is_verified = worker.get("verificationStatus") == "verified"
        if not include_unverified and not is_verified:
            continue

        dist_km = haversine_km(
            float(msme["lat"]),
            float(msme["lng"]),
            float(worker["lat"]),
            float(worker["lng"]),
        )
        if dist_km > max_radius:
            continue

        skill_info = compute_skill_score(job, worker)
        if not skill_info["tradeExact"] and skill_info["skillOverlapPct"] == 0:
            continue

        avail_info = compute_availability_score(
            required_dates, worker.get("unavailableDates", [])
        )

        # Proximity score: 0-25 pts (closer workers score higher)
        proximity_score = round(max(0.0, (1.0 - (dist_km / max(max_radius, 1.0))) * 20.0 + 5.0), 1)
        # Trust & Passport score: 0-10 pts
        trust_rating = float(worker.get("trustRating", 4.5))
        completed_jobs = int(worker.get("completedJobsCount", 0))
        trust_score = round(min(10.0, (trust_rating / 5.0) * 7.0 + min(completed_jobs, 6) * 0.5), 1)

        # Penalize if not fully available during requested dates
        total_score = skill_info["score"] + avail_info["score"] + proximity_score + trust_score
        if not avail_info["fullyAvailable"]:
            total_score *= 0.65

        wage_delta = int(worker.get("dailyRateInr", 0)) - int(job.get("dailyWageInr", 0))

        results.append(
            {
                "workerId": worker["id"],
                "passportCode": worker["passportCode"],
                "name": worker["name"],
                "primaryTrade": worker["primaryTrade"],
                "experienceTier": worker["experienceTier"],
                "experienceYears": worker["experienceYears"],
                "locality": worker["locality"],
                "preferredLanguage": worker["preferredLanguage"],
                "dailyRateInr": worker["dailyRateInr"],
                "wageDeltaInr": wage_delta,
                "distanceKm": round(dist_km, 2),
                "trustRating": trust_rating,
                "completedJobsCount": completed_jobs,
                "verificationStatus": worker["verificationStatus"],
                "verificationSource": worker["verificationSource"],
                "matchScore": round(min(total_score, 100.0), 1),
                "breakdown": {
                    "skillScore": skill_info["score"],
                    "proximityScore": proximity_score,
                    "availabilityScore": avail_info["score"],
                    "trustScore": trust_score,
                },
                "availability": avail_info,
                "matchedSkills": skill_info["matchedSkills"],
                "lat": worker["lat"],
                "lng": worker["lng"],
            }
        )

    results.sort(key=lambda item: (item["availability"]["fullyAvailable"], item["matchScore"]), reverse=True)
    return {
        "engine": "python-matcher-v1",
        "jobId": job.get("id"),
        "radiusKm": max_radius,
        "totalEvaluated": len(workers),
        "matchedCount": len(results),
        "matches": results,
    }


class MatcherHandler(BaseHTTPRequestHandler):
    def do_POST(self) -> None:  # noqa: N802
        if self.path != "/match":
            self.send_response(404)
            self.end_headers()
            return
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length).decode("utf-8")
        payload = json.loads(raw)
        result = match_workers(payload)
        body = json.dumps(result).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main() -> None:
    if len(sys.argv) >= 3 and sys.argv[1] == "--serve":
        port = int(sys.argv[2])
        server = HTTPServer(("127.0.0.1", port), MatcherHandler)
        print(f"KarmaReturns Python Matching Engine listening on http://127.0.0.1:{port}", flush=True)
        server.serve_forever()
        return

    raw = sys.stdin.read()
    if not raw.strip():
        print(json.dumps({"error": "Empty input payload"}))
        sys.exit(1)
    payload = json.loads(raw)
    print(json.dumps(match_workers(payload)))


if __name__ == "__main__":
    main()
