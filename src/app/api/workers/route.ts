import { NextRequest, NextResponse } from "next/server";
import {
  createWorker,
  listWorkers,
  setWorkerLanguage,
  toggleWorkerAvailability,
  verifyWorker,
} from "@/lib/db";
import { isSupportedLanguage } from "@/lib/i18n";

export async function GET(req: NextRequest) {
  const clusterId = req.nextUrl.searchParams.get("clusterId") ?? undefined;
  return NextResponse.json({ workers: listWorkers(clusterId) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.name || !body.phone || !body.clusterId || !body.primaryTrade) {
      return NextResponse.json(
        { error: "Name, phone, cluster, and primary trade are required." },
        { status: 400 }
      );
    }
    const skills = Array.isArray(body.skills)
      ? body.skills.map(String)
      : String(body.skills || body.primaryTrade)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const worker = createWorker({
      name: String(body.name),
      phone: String(body.phone),
      clusterId: String(body.clusterId),
      preferredLanguage: body.preferredLanguage || "bn",
      primaryTrade: String(body.primaryTrade),
      skills,
      experienceYears: Number(body.experienceYears || 2),
      experienceTier: body.experienceTier || "Skilled",
      dailyRateInr: Number(body.dailyRateInr || 650),
      locality: String(body.locality || "Cluster Hub"),
      itiCertificateId: body.itiCertificateId ? String(body.itiCertificateId) : undefined,
      nsdcSectorSkill: body.nsdcSectorSkill ? String(body.nsdcSectorSkill) : undefined,
      idProofType: body.idProofType ? String(body.idProofType) : undefined,
      idProofLast4: body.idProofLast4 ? String(body.idProofLast4) : undefined,
      idDocPreview: body.idDocPreview ? String(body.idDocPreview) : undefined,
      priorExperiences: Array.isArray(body.priorExperiences) ? body.priorExperiences : undefined,
      assistedBy: body.assistedBy ? String(body.assistedBy) : undefined,
    });
    return NextResponse.json({ worker }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to register worker" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: "Worker id is required" }, { status: 400 });
    }

    if (body.action === "toggle_availability") {
      const worker = toggleWorkerAvailability(
        String(body.id),
        String(body.date),
        Boolean(body.isAvailable)
      );
      if (!worker) return NextResponse.json({ error: "Worker not found" }, { status: 404 });
      return NextResponse.json({ worker });
    }

    if (body.action === "verify") {
      const worker = verifyWorker(
        String(body.id),
        body.verificationStatus || "verified",
        body.verificationSource
      );
      if (!worker) return NextResponse.json({ error: "Worker not found" }, { status: 404 });
      return NextResponse.json({ worker });
    }

    if (body.action === "set_language") {
      if (!isSupportedLanguage(body.preferredLanguage)) {
        return NextResponse.json({ error: "Unsupported language" }, { status: 400 });
      }
      const worker = setWorkerLanguage(String(body.id), body.preferredLanguage);
      if (!worker) return NextResponse.json({ error: "Worker not found" }, { status: 404 });
      return NextResponse.json({ worker });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update worker" },
      { status: 400 }
    );
  }
}
