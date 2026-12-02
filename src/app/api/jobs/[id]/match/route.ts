import { NextRequest, NextResponse } from "next/server";
import { getJobById, getMsmeById, listWorkers } from "@/lib/db";
import { runMatchingEngine } from "@/lib/matching";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const job = getJobById(id);
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }
  const msme = getMsmeById(job.msmeId);
  if (!msme) {
    return NextResponse.json({ error: "MSME not found" }, { status: 404 });
  }

  const radiusOverride = req.nextUrl.searchParams.get("radiusKm");
  const includeUnverified = req.nextUrl.searchParams.get("includeUnverified") === "true";

  const effectiveJob = radiusOverride
    ? { ...job, radiusKm: Number(radiusOverride) || job.radiusKm }
    : job;

  const workers = listWorkers();
  const result = runMatchingEngine({
    job: effectiveJob,
    msme,
    workers,
    includeUnverified,
  });

  return NextResponse.json({
    job: effectiveJob,
    msme,
    ...result,
  });
}
