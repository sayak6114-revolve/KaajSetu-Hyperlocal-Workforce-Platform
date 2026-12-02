import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { CLUSTERS, getWorkerByIdOrCode, listPassportLogs } from "@/lib/db";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const worker = getWorkerByIdOrCode(id);
  if (!worker) {
    return NextResponse.json({ error: "Skill Passport not found" }, { status: 404 });
  }

  const logs = listPassportLogs(worker.id);
  const cluster = CLUSTERS.find((c) => c.id === worker.clusterId) ?? CLUSTERS[0];
  const origin = req.nextUrl.origin || "http://localhost:3000";
  const verifyUrl = `${origin}/passport/${worker.passportCode}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    margin: 1,
    width: 180,
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  return NextResponse.json({
    worker,
    cluster,
    logs,
    verifyUrl,
    qrDataUrl,
  });
}
