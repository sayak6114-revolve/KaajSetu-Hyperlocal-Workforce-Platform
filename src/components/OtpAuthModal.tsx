"use client";

import { useState } from "react";
import { KeyRound, LogOut, ShieldCheck, Smartphone, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { AuthSession, UserRole } from "@/lib/types";

interface OtpAuthModalProps {
  currentSession: AuthSession | null;
  onClose: () => void;
  onAuthenticated: (session: AuthSession | null) => void;
}

export interface OtpLoginFormProps {
  currentSession: AuthSession | null;
  onAuthenticated: (session: AuthSession | null) => void;
  onDone?: () => void;
}

const DEMO_PHONES: Record<UserRole, string> = {
  worker: "+91-98361-10101",
  msme: "+91-98301-44112",
  dic_kiosk: "+91-98300-00001",
};

export function OtpLoginForm({
  currentSession,
  onAuthenticated,
  onDone,
}: OtpLoginFormProps) {
  const { t } = useLanguage();
  const [role, setRole] = useState<UserRole>("worker");
  const [phone, setPhone] = useState(DEMO_PHONES.worker);
  const [otp, setOtp] = useState("");
  const [otpRequested, setOtpRequested] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function requestOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request", phone, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("auth.requestFailedError"));
      setOtpRequested(true);
      setGeneratedOtp(data.demoOtp || "123456");
      setOtp(data.demoOtp || "123456");
      setDeliveryMode(data.deliveryMode || "sandbox_simulated");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("auth.requestFailedError"));
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", phone, role, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("auth.wrongOtpError"));
      onAuthenticated(data.session);
      onDone?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("auth.wrongOtpError"));
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/otp", { method: "DELETE" });
    onAuthenticated(null);
    onDone?.();
  }

  return (
    <div className="space-y-4">
      {currentSession && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs dark:border-emerald-800/60 dark:bg-emerald-950/40">
          <div>
            <p className="font-bold text-emerald-900 dark:text-emerald-200">
              {t("auth.signedInAs", { name: currentSession.displayName })}
            </p>
            <p className="text-emerald-700 dark:text-emerald-300">
              {currentSession.role.toUpperCase()} &bull; {currentSession.phone}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 font-semibold text-stone-700 ring-1 ring-emerald-200 hover:bg-stone-50 dark:bg-stone-800 dark:text-stone-200 dark:ring-emerald-800/60 dark:hover:bg-stone-700"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            {t("nav.signOut")}
          </button>
        </div>
      )}

      <div
        role="group"
        aria-label={t("auth.roleLabel")}
        className="grid grid-cols-3 gap-1.5 rounded-xl bg-orange-50 p-1 ring-1 ring-orange-200 dark:bg-stone-800 dark:ring-stone-700"
      >
        {(["worker", "msme", "dic_kiosk"] as UserRole[]).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => {
              setRole(r);
              setPhone(DEMO_PHONES[r]);
              setOtpRequested(false);
            }}
            className={`min-h-[40px] rounded-lg py-2 text-xs font-bold transition ${
              role === r
                ? "bg-orange-600 text-white shadow-2xs"
                : "text-stone-700 hover:bg-orange-100 dark:text-stone-300 dark:hover:bg-stone-700"
            }`}
          >
            {r === "worker"
              ? t("auth.roleWorker")
              : r === "msme"
              ? t("auth.roleMsme")
              : t("auth.roleDicKiosk")}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </p>
      )}

      {!otpRequested ? (
        <form onSubmit={requestOtp} className="space-y-3">
          <div>
            <label htmlFor="otp-phone-input" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("auth.phoneLabel")}
            </label>
            <div className="relative mt-1">
              <Smartphone
                className="absolute left-3 top-3 h-4 w-4 text-stone-400"
                aria-hidden="true"
              />
              <input
                id="otp-phone-input"
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-orange-200 bg-white py-2 pl-9 pr-3 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] w-full rounded-xl bg-orange-600 py-2.5 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-50"
          >
            {loading ? t("auth.sendingOtp") : t("auth.sendOtp")}
          </button>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="space-y-3">
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
            <p className="font-semibold">
              {t("auth.otpDispatched")} (
              {deliveryMode === "supabase_sms" ? t("auth.liveSms") : t("auth.sandboxSms")})
            </p>
            <p className="mt-0.5">
              {t("auth.demoOtpNote", { phone })}{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold dark:bg-stone-900 dark:text-amber-200">
                {generatedOtp}
              </code>
            </p>
          </div>
          <div>
            <label htmlFor="otp-code-input" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t("auth.enterOtpLabel")}
            </label>
            <input
              id="otp-code-input"
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-orange-200 bg-white px-3 py-2 font-mono text-base font-bold tracking-widest text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOtpRequested(false)}
              className="min-h-[44px] rounded-xl border border-orange-200 bg-white px-4 py-2 text-xs font-semibold text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
            >
              {t("auth.changeNumber")}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-orange-600 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {loading ? t("auth.verifying") : t("auth.verifyAndSignIn")}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function OtpAuthModal({
  currentSession,
  onClose,
  onAuthenticated,
}: OtpAuthModalProps) {
  const { t } = useLanguage();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-xs dark:bg-black/70">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("auth.modalTitle")}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-orange-200 bg-[#FFFDF9] shadow-xl dark:border-stone-800 dark:bg-stone-900"
      >
        <div className="flex items-center justify-between border-b border-orange-200 bg-orange-50/70 px-5 py-4 dark:border-stone-800 dark:bg-stone-800/70">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-orange-700 dark:text-orange-400" aria-hidden="true" />
            <h3 className="font-bold text-stone-900 dark:text-stone-100">{t("auth.modalTitle")}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.dismiss")}
            className="min-h-[40px] min-w-[40px] rounded-lg p-1 text-stone-500 hover:bg-orange-100 dark:text-stone-400 dark:hover:bg-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5">
          <OtpLoginForm
            currentSession={currentSession}
            onAuthenticated={onAuthenticated}
            onDone={onClose}
          />
        </div>
      </div>
    </div>
  );
}
