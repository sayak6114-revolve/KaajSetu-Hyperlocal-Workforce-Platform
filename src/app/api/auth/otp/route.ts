import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  triggerSupabasePhoneOtp,
  verifySessionToken,
} from "@/lib/auth";
import {
  createOtpSession,
  getWorkerByIdOrCode,
  listMsmes,
  listWorkers,
  logNotification,
  verifyOtpSession,
} from "@/lib/db";
import { UserRole } from "@/lib/types";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  const preferredLanguage =
    session?.role === "worker"
      ? getWorkerByIdOrCode(session.entityId)?.preferredLanguage ?? null
      : null;
  return NextResponse.json({ session, preferredLanguage });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body.action || "request");
    const phone = String(body.phone || "").trim();
    const role = (body.role || "worker") as UserRole;

    if (!phone) {
      return NextResponse.json({ error: "Mobile number is required" }, { status: 400 });
    }

    if (action === "request") {
      const otpSession = createOtpSession(phone, role);
      const sentViaSupabase = await triggerSupabasePhoneOtp(phone);

      logNotification({
        channel: "sms",
        recipientPhone: phone,
        recipientName: `${role.toUpperCase()} User`,
        language: "en",
        eventType: "otp_login",
        messageBody: `Your Karmajeevi login OTP is ${otpSession.otpCode} (demo shortcut 123456 also accepted).`,
        deliveryMode: sentViaSupabase ? "live_api" : "sandbox_simulated",
        status: "sent",
      });

      return NextResponse.json({
        sent: true,
        deliveryMode: sentViaSupabase ? "supabase_sms" : "sandbox_simulated",
        demoOtp: otpSession.otpCode,
        expiresAt: otpSession.expiresAt,
      });
    }

    if (action === "verify") {
      const otp = String(body.otp || "").trim();
      const ok = verifyOtpSession(phone, role, otp);
      if (!ok) {
        return NextResponse.json(
          { error: "Invalid or expired OTP. Enter the generated OTP or 123456." },
          { status: 401 }
        );
      }

      let entityId = "dic-kiosk-1";
      let displayName = "DIC / ITI Kiosk Coordinator";

      if (role === "worker") {
        const w = listWorkers().find((item) => item.phone === phone) ?? listWorkers()[0];
        entityId = w?.id ?? "wrk-101";
        displayName = w?.name ?? "Skilled Worker";
      } else if (role === "msme") {
        const m = listMsmes().find((item) => item.contactPhone === phone) ?? listMsmes()[0];
        entityId = m?.id ?? "msme-howrah-1";
        displayName = m?.name ?? "MSME Employer";
      }

      const session = {
        role,
        phone,
        entityId,
        displayName,
        verifiedAt: new Date().toISOString(),
      };

      const token = signSessionToken(session);
      const res = NextResponse.json({ session });
      res.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }

    return NextResponse.json({ error: "Unsupported auth action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Authentication failed" },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ loggedOut: true });
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}
