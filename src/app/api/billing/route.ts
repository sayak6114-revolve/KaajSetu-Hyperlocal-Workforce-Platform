import { NextRequest, NextResponse } from "next/server";
import { listInvoices, payInvoice } from "@/lib/db";

export async function GET(req: NextRequest) {
  const msmeId = req.nextUrl.searchParams.get("msmeId") ?? undefined;
  return NextResponse.json({ invoices: listInvoices(msmeId) });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: "Invoice id is required" }, { status: 400 });
    }
    const invoice = payInvoice(
      String(body.id),
      String(body.paymentMethod || "UPI / Razorpay")
    );
    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }
    return NextResponse.json({ invoice });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Payment failed" },
      { status: 400 }
    );
  }
}
