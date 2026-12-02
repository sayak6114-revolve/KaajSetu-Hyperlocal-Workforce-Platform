import { NextRequest, NextResponse } from "next/server";
import { getDistrictAnalytics, getSystemIntegrationStatus } from "@/lib/db";

export async function GET(req: NextRequest) {
  const clusterId = req.nextUrl.searchParams.get("clusterId") ?? undefined;
  return NextResponse.json({
    ...getDistrictAnalytics(clusterId),
    integrations: getSystemIntegrationStatus(),
  });
}
