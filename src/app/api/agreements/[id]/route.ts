import { NextRequest, NextResponse } from "next/server";
import { completeAgreementWithRatings, signAgreementWithOtp } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    if (body.action === "sign") {
      const agreement = signAgreementWithOtp(id, String(body.otp || ""));
      return NextResponse.json({ agreement });
    }

    if (body.action === "complete") {
      const agreement = completeAgreementWithRatings({
        agreementId: id,
        msmeRatingForWorker: body.msmeRatingForWorker,
        workerRatingForMsme: body.workerRatingForMsme,
        employerEndorsement: body.employerEndorsement,
      });
      return NextResponse.json({ agreement });
    }

    return NextResponse.json({ error: "Unsupported agreement action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update agreement" },
      { status: 400 }
    );
  }
}
