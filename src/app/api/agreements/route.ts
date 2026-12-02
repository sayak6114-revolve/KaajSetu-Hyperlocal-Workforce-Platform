import { NextRequest, NextResponse } from "next/server";
import { createWorkAgreement, listAgreements } from "@/lib/db";

export async function GET(req: NextRequest) {
  const workerId = req.nextUrl.searchParams.get("workerId") ?? undefined;
  const msmeId = req.nextUrl.searchParams.get("msmeId") ?? undefined;
  return NextResponse.json({ agreements: listAgreements({ workerId, msmeId }) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.jobId || !body.workerId) {
      return NextResponse.json({ error: "jobId and workerId are required" }, { status: 400 });
    }
    const agreement = createWorkAgreement({
      jobId: String(body.jobId),
      workerId: String(body.workerId),
      language: body.language,
      autoSignWorker: Boolean(body.autoSignWorker),
    });
    return NextResponse.json({ agreement }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create agreement" },
      { status: 400 }
    );
  }
}
