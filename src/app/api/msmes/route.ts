import { NextRequest, NextResponse } from "next/server";
import { createMsme, listMsmes, verifyMsme } from "@/lib/db";

export async function GET(req: NextRequest) {
  const clusterId = req.nextUrl.searchParams.get("clusterId") ?? undefined;
  return NextResponse.json({ msmes: listMsmes(clusterId) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.name || !body.udyamId || !body.clusterId) {
      return NextResponse.json(
        { error: "Enterprise name, Udyam Registration ID, and cluster are required." },
        { status: 400 }
      );
    }
    const msme = createMsme({
      name: String(body.name),
      udyamId: String(body.udyamId),
      gstNumber: String(body.gstNumber || "19PENDING0000A1Z0"),
      clusterId: String(body.clusterId),
      tradeSector: String(body.tradeSector || "Manufacturing & Engineering"),
      address: String(body.address || "Industrial Cluster Hub"),
      contactPhone: String(body.contactPhone || "+91-98000-00000"),
    });
    return NextResponse.json({ msme }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to register MSME" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: "MSME id is required" }, { status: 400 });
    }
    const msme = verifyMsme(String(body.id), Boolean(body.verified));
    if (!msme) {
      return NextResponse.json({ error: "MSME not found" }, { status: 404 });
    }
    return NextResponse.json({ msme });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update MSME" },
      { status: 400 }
    );
  }
}
