import { NextResponse } from "next/server";
import { listClusters } from "@/lib/db";

export async function GET() {
  return NextResponse.json({ clusters: listClusters() });
}
