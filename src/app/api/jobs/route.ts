import { NextRequest, NextResponse } from "next/server";
import { createJob, listJobs } from "@/lib/db";

export async function GET(req: NextRequest) {
  const clusterId = req.nextUrl.searchParams.get("clusterId") ?? undefined;
  return NextResponse.json({ jobs: listJobs(clusterId) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.msmeId || !body.title || !body.requiredTrade || !body.startDate || !body.endDate) {
      return NextResponse.json(
        { error: "MSME, title, trade, start date, and end date are required." },
        { status: 400 }
      );
    }

    const skills = Array.isArray(body.requiredSkills)
      ? body.requiredSkills.map(String)
      : String(body.requiredSkills || body.requiredTrade)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const job = createJob({
      msmeId: String(body.msmeId),
      title: String(body.title),
      requiredTrade: String(body.requiredTrade),
      requiredSkills: skills,
      experienceTier: body.experienceTier || "Skilled",
      workersNeeded: Number(body.workersNeeded || 1),
      startDate: String(body.startDate),
      endDate: String(body.endDate),
      dailyWageInr: Number(body.dailyWageInr || 700),
      radiusKm: Number(body.radiusKm || 10),
      scopeEn: String(body.scopeEn || body.title),
      scopeLocal: body.scopeLocal ? String(body.scopeLocal) : undefined,
    });

    return NextResponse.json({ job }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to post job" },
      { status: 400 }
    );
  }
}
