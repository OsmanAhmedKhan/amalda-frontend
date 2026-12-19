"use client";

import { useActionState, useState } from "react";
import {
  adminPasswordStep,
  adminVerifyOtpStep,
  adminResendOtp,
} from "../actions";
import {
  Scale,
  ShieldCheck,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Lock,
} from "lucide-react";

export default function AdminLoginPage() {
  const [credState, credAction, isCredPending] = useActionState(adminPasswordStep, null);
  const [otpState, otpAction, isOtpPending] = useActionState(adminVerifyOtpStep, null);
  const [resendStatus, setResendStatus] = useState<{ error?: string; success?: string } | null>(
    null
  );
  const [isResending, setIsResending] = useState(false);

  const isOtpStep = credState?.step === "otp";

  const handleResend = async () => {
    if (isResending) return;
    setIsResending(true);
    setResendStatus(null);
    const res = await adminResendOtp();
    setResendStatus(res);
    setIsResending(false);
  };

  return (
    <div className="min-h-[100svh] w-full bg-[#0A0A0C] text-[#FFFFFF] font-sans antialiased flex flex-col selection:bg-[#FFFFFF] selection:text-[#0A0A0C]">
      {/* Minimal Header */}
      <header className="h-14 sm:h-16 w-full px-4 sm:px-10 flex items-center justify-between gap-2 border-b border-[#1E1E24] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-6 w-6 bg-[#FFFFFF] flex items-center justify-center shrink-0">
            <Scale className="h-3 w-3 text-[#0A0A0C]" strokeWidth={2.2} />
          </div>
          <span className="font-semibold text-xs tracking-tight text-[#FFFFFF] truncate">
            AMALDA Legal
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8E8E93] shrink-0">
          <Lock className="w-3 h-3" /> Root Console
        </span>
      </header>

      {/* Center Authentication Card */}
      <main className="flex-1 w-full flex items-start sm:items-center justify-center px-4 sm:px-6 pt-6 pb-10 sm:py-12 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="w-full max-w-md bg-[#111115] border border-[#23232A] p-5 sm:p-10 shadow-2xl">
          <div className="mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#1A1A20] border border-[#2C2C35] text-[10px] font-medium text-[#A1A1AA] mb-4 sm:mb-5">
              {isOtpStep ? (
                <>
                  <KeyRound className="w-3 h-3 text-[#FFFFFF] shrink-0" />
                  <span>Step 2 of 2 · Email Verification</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3 h-3 text-[#FFFFFF] shrink-0" />
                  <span>Step 1 of 2 · Root Authentication</span>
                </>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#FFFFFF] mb-2">
              {isOtpStep ? "Enter verification code" : "Administrator sign in"}
            </h1>
            <p className="text-xs text-[#8E8E93] leading-relaxed">
              {isOtpStep
                ? "Enter the 6-digit code sent to the authorized root email address."
                : "Restricted to the designated AMALDA root administrator. Multi-factor verification is required on every session."}
            </p>
          </div>

          {(credState?.error || otpState?.error || resendStatus?.error) && (
            <div className="flex items-start gap-2.5 p-3.5 bg-[#2A1215] border border-[#5C1D24] mb-5 sm:mb-6">
              <AlertTriangle className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
              <p className="text-xs text-[#FCA5A5] leading-relaxed break-words">
                {otpState?.error || resendStatus?.error || credState?.error}
              </p>
            </div>
          )}

          {(resendStatus?.success || (isOtpStep && credState?.message && !otpState?.error)) && (
            <div className="flex items-start gap-2.5 p-3.5 bg-[#0F2417] border border-[#1E4D30] mb-5 sm:mb-6">
              <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
              <p className="text-xs text-[#86EFAC] leading-relaxed break-words">
                {resendStatus?.success || credState?.message}
              </p>
            </div>
          )}

          {isOtpStep ? (
            <>
              <form action={otpAction} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="admin-otp"
                    className="text-[11px] font-medium text-[#A1A1AA]"
                  >
                    6-digit code
                  </label>
                  <input
                    id="admin-otp"
                    name="token"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    autoFocus
                    placeholder="000000"
                    className="w-full h-12 bg-[#0A0A0C] border border-[#2C2C35] focus:border-[#FFFFFF] px-4 text-xl font-mono tracking-[0.4em] text-[#FFFFFF] placeholder:text-[#3F3F46] focus:outline-none transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isOtpPending}
                  className="min-h-[44px] h-11 bg-[#FFFFFF] hover:bg-[#E4E4E7] text-[#0A0A0C] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <span>{isOtpPending ? "Verifying..." : "Verify & Enter Console"}</span>
                  {!isOtpPending && <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-[#1E1E24] flex items-center justify-between gap-2 text-xs">
                <span className="text-[#71717A]">Didn&apos;t receive the code?</span>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={isResending}
                  className="text-[#FFFFFF] font-medium hover:underline underline-offset-4 disabled:opacity-40 cursor-pointer shrink-0"
                >
                  {isResending ? "Sending..." : "Resend code"}
                </button>
              </div>
            </>
          ) : (
            <form action={credAction} className="flex flex-col gap-4 sm:gap-5">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="admin-email"
                  className="text-[11px] font-medium text-[#A1A1AA]"
                >
                  Root email
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="admin@amalda.legal"
                  className="w-full h-11 bg-[#0A0A0C] border border-[#2C2C35] focus:border-[#FFFFFF] px-3.5 text-[16px] sm:text-sm text-[#FFFFFF] placeholder:text-[#52525B] focus:outline-none transition-colors"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="admin-password"
                  className="text-[11px] font-medium text-[#A1A1AA]"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  className="w-full h-11 bg-[#0A0A0C] border border-[#2C2C35] focus:border-[#FFFFFF] px-3.5 text-[16px] sm:text-sm text-[#FFFFFF] placeholder:text-[#52525B] focus:outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isCredPending}
                className="mt-1 min-h-[44px] h-11 bg-[#FFFFFF] hover:bg-[#E4E4E7] text-[#0A0A0C] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <span>{isCredPending ? "Verifying credentials..." : "Continue to OTP"}</span>
                {!isCredPending && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
