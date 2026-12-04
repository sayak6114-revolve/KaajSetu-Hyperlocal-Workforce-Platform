import { NextRequest, NextResponse } from "next/server";
import { listNotificationLogs, logNotification } from "@/lib/db";
import { dispatchWhatsAppOrSmsAlert } from "@/lib/notifications";
import { LanguageCode } from "@/lib/types";

export async function GET(req: NextRequest) {
  const limit = Number(req.nextUrl.searchParams.get("limit") || 20);
  return NextResponse.json({ notifications: listNotificationLogs(limit) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phone = String(body.recipientPhone || "+91-98361-10101");
    const name = String(body.recipientName || "Worker");
    const language = (body.language || "bn") as LanguageCode;
    const messageBody = String(body.messageBody || "KarmaReturns Hyperlocal Job Alert");
    const channel = (body.channel || "whatsapp") as "whatsapp" | "sms" | "kiosk";

    const dispatched = await dispatchWhatsAppOrSmsAlert({
      phone,
      message: messageBody,
      language,
    });

    const record = logNotification({
      channel,
      recipientPhone: phone,
      recipientName: name,
      language,
      eventType: String(body.eventType || "job_alert"),
      messageBody,
      deliveryMode: dispatched.deliveryMode,
      status: dispatched.status,
    });

    return NextResponse.json({ notification: record }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to dispatch notification" },
      { status: 400 }
    );
  }
}
