import crypto from "node:crypto";
import { AuthSession, UserRole } from "./types";

const SECRET = process.env.KAAJSETU_SESSION_SECRET || "kaajsetu-dev-secret-change-in-prod";
export const SESSION_COOKIE_NAME = "kaajsetu_session";

export function signSessionToken(session: AuthSession): string {
  const payload = Buffer.from(JSON.stringify(session), "utf-8").toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token?: string | null): AuthSession | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as AuthSession;
  } catch {
    return null;
  }
}

export async function triggerSupabasePhoneOtp(phone: string): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;

  try {
    const res = await fetch(`${url}/auth/v1/otp`, {
      method: "POST",
      headers: {
        apikey: key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ phone }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function getDefaultRoleLabel(role: UserRole): string {
  if (role === "msme") return "MSME Employer";
  if (role === "worker") return "Skilled Worker";
  return "DIC / ITI Kiosk Operator";
}
