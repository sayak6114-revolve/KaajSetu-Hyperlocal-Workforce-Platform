"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, UserPlus } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { OtpLoginForm } from "@/components/OtpAuthModal";
import { getRoleHomePath, isRouteAllowedForRole } from "@/lib/navigation";
import { AuthSession } from "@/lib/types";

function LoginContent() {
  const { session, setSession } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");

  function handleAuthenticated(nextSession: AuthSession | null) {
    setSession(nextSession);
    if (!nextSession) return;
    if (nextPath && isRouteAllowedForRole(nextSession.role, nextPath)) {
      router.push(nextPath);
    } else {
      router.push(getRoleHomePath(nextSession.role));
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-orange-200 bg-[#FFFDF9] p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">{t("auth.loginPageTitle")}</h1>
            <p className="text-xs text-stone-600 dark:text-stone-400">{t("auth.loginPageSubtitle")}</p>
          </div>
        </div>

        <OtpLoginForm currentSession={session} onAuthenticated={handleAuthenticated} />
      </div>

      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50/60 p-4 text-xs sm:flex-row dark:border-stone-800 dark:bg-stone-900">
        <span className="text-stone-700 dark:text-stone-300">{t("auth.newUserPrompt")}</span>
        <Link
          href="/onboard"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 font-bold text-white hover:bg-orange-700"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          {t("auth.getStartedRegister")}
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-8 text-sm text-stone-500 dark:text-stone-400">...</div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
