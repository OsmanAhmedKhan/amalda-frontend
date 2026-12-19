"use client";

import { useActionState, useState } from "react";
import {
  registerWorkspace,
  verifySignupOtp,
  resendSignupOtp,
  signupWithProvider,
} from "./actions";
import { Scale, ArrowRight, AlertTriangle, CheckCircle2, MailCheck } from "lucide-react";
import Link from "next/link";
import AuthShowcasePanel from "@/components/AuthShowcasePanel";

export default function SignupPage() {
  const [signupState, signupAction, isSignupPending] = useActionState(registerWorkspace, null);
  const [verifyState, verifyAction, isVerifyPending] = useActionState(verifySignupOtp, null);
  const [resendStatus, setResendStatus] = useState<{ error?: string; success?: string } | null>(
    null
  );
  const [isResending, setIsResending] = useState(false);

  const isVerifyStep = signupState?.step === "verify";
  const pendingEmail = verifyState?.email || signupState?.email || "";

  const handleResend = async () => {
    if (!pendingEmail || isResending) return;
    setIsResending(true);
    setResendStatus(null);
    const result = await resendSignupOtp(pendingEmail);
    setResendStatus(result);
    setIsResending(false);
  };

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] w-full overflow-y-auto lg:overflow-hidden bg-[#FFFFFF] flex font-sans selection:bg-[#D1D1D6] selection:text-[#000000]">
      {/* LEFT COLUMN */}
      <div className="w-full lg:w-[45%] xl:w-[40%] min-h-[100dvh] lg:min-h-0 lg:h-full flex flex-col relative z-10 bg-[#FFFFFF] shadow-[4px_0_24px_rgba(0,0,0,0.05)] lg:overflow-y-auto">
        <header className="px-5 sm:px-6 py-4 lg:hidden flex items-center justify-between border-b border-[#F4F4F6] shrink-0">
          <Link prefetch={false}
            href="/"
            className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
          >
            <div className="h-5 w-5 bg-[#000000] flex items-center justify-center shrink-0">
              <Scale className="h-2.5 w-2.5 text-[#FFFFFF]" strokeWidth={2} />
            </div>
            <span className="font-bold text-xs tracking-tight text-[#000000]">AMALDA LEGAL</span>
          </Link>
        </header>

        <main className="flex-1 flex flex-col justify-center px-5 sm:px-12 lg:px-16 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] max-w-md lg:max-w-none w-full mx-auto relative">
          <div className="hidden lg:flex items-center gap-2 mb-6 cursor-pointer hover:opacity-80 transition-opacity w-fit">
            <Link prefetch={false} href="/" className="flex items-center gap-2">
              <div className="h-6 w-6 bg-[#000000] flex items-center justify-center shrink-0">
                <Scale className="h-3 w-3 text-[#FFFFFF]" strokeWidth={2} />
              </div>
              <span className="font-bold text-sm tracking-tight text-[#000000]">AMALDA LEGAL</span>
            </Link>
          </div>

          {isVerifyStep ? (
            <div>
              <div className="mb-6">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#F4F4F6] border border-[#D1D1D6] text-[9px] font-bold uppercase tracking-widest text-[#000000] mb-4">
                  <MailCheck className="w-3 h-3" /> Email Verification
                </div>
                <h1 className="text-2xl md:text-3xl font-light text-[#000000] tracking-tight mb-1.5">
                  Enter <span className="font-extrabold">code.</span>
                </h1>
                <p className="text-[#666666] text-xs mb-3 break-words">
                  We sent a 6-digit verification code to{" "}
                  <span className="font-bold text-[#000000]">{pendingEmail}</span>.
                </p>
                <div className="h-px w-8 bg-[#000000]" />
              </div>

              {(verifyState?.error || resendStatus?.error) && (
                <div className="flex items-start gap-2 p-3 bg-[#FFF4F4] border border-[#FFCCCC] mb-4">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#CC0000] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-[10px] text-[#993333] font-bold">
                    {verifyState?.error || resendStatus?.error}
                  </p>
                </div>
              )}

              {resendStatus?.success && (
                <div className="flex items-start gap-2 p-3 bg-[#E6F4E6] border border-[#B3E6B3] mb-4">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#008800] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-[10px] text-[#008800] font-bold">
                    {resendStatus.success}
                  </p>
                </div>
              )}

              <form action={verifyAction} className="flex flex-col gap-5">
                <input type="hidden" name="email" value={pendingEmail} />

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="signup-otp" className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                    6-Digit Verification Code
                  </label>
                  <input
                    id="signup-otp"
                    type="text"
                    name="token"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="000000"
                    className="w-full border-b-2 border-[#D1D1D6] bg-transparent pb-2 pt-1 text-2xl font-mono tracking-[0.4em] sm:tracking-[0.5em] text-[#000000] placeholder:text-[#CCCCCC] focus:outline-none focus:border-[#000000] transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isVerifyPending}
                  className="bg-[#000000] text-[#FFFFFF] w-full py-3.5 sm:py-3 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all hover:bg-[#333333] disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
                >
                  {isVerifyPending ? "Verifying..." : "Verify & Activate Account"}
                  {!isVerifyPending && (
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  )}
                </button>
              </form>

              <div className="mt-6 pt-4 border-t border-[#EBEBEF] flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#666666]">
                  Didn&apos;t receive a code?
                </span>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={isResending}
                  className="text-[10px] font-bold uppercase tracking-widest text-[#000000] border-b border-[#000000] pb-0.5 hover:opacity-70 disabled:opacity-40 shrink-0 cursor-pointer"
                >
                  {isResending ? "Sending..." : "Resend Code"}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-4 lg:mb-5">
                <h1 className="text-2xl md:text-3xl font-light text-[#000000] tracking-tight mb-1.5">
                  Create <span className="font-extrabold">account.</span>
                </h1>
                <p className="text-[#666666] text-xs mb-3">
                  Sign up to start analyzing your legal documents.
                </p>
                <div className="h-px w-8 bg-[#000000]" />
              </div>

              {signupState?.error && (
                <div className="flex items-start gap-2 p-3 bg-[#FFF4F4] border border-[#FFCCCC] mb-4">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#CC0000] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-[10px] text-[#993333] font-bold">
                    {signupState.error}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2.5 mb-4">
                <form action={signupWithProvider}>
                  <input type="hidden" name="provider" value="google" />
                  <button
                    type="submit"
                    className="w-full border border-[#D1D1D6] bg-[#FFFFFF] py-3 sm:py-2.5 text-[10px] font-bold uppercase tracking-widest text-[#000000] hover:bg-[#F4F4F6] hover:border-[#000000] transition-colors flex items-center justify-center gap-3 cursor-pointer"
                  >
                    <svg viewBox="0 0 24 24" width="14" height="14" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                    Continue with Google
                  </button>
                </form>

                <form action={signupWithProvider}>
                  <input type="hidden" name="provider" value="github" />
                  <button
                    type="submit"
                    className="w-full border border-[#D1D1D6] bg-[#FFFFFF] py-3 sm:py-2.5 text-[10px] font-bold uppercase tracking-widest text-[#000000] hover:bg-[#F4F4F6] hover:border-[#000000] transition-colors flex items-center justify-center gap-3 cursor-pointer"
                  >
                    <svg viewBox="0 0 24 24" width="14" height="14" xmlns="http://www.w3.org/2000/svg" fill="#000000">
                      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                    </svg>
                    Continue with GitHub
                  </button>
                </form>
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className="h-px flex-1 bg-[#EBEBEF]" />
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#999999]">
                  Or register with email
                </span>
                <div className="h-px flex-1 bg-[#EBEBEF]" />
              </div>

              <form action={signupAction} className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="signup-name" className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    name="name"
                    required
                    placeholder="Jane Doe"
                    className="w-full border-b border-[#D1D1D6] bg-transparent pb-1.5 pt-1 text-[16px] sm:text-xs text-[#000000] placeholder:text-[#999999] focus:outline-none focus:border-[#000000] transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="signup-email" className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                    Email address
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    name="email"
                    required
                    placeholder="name@company.com"
                    className="w-full border-b border-[#D1D1D6] bg-transparent pb-1.5 pt-1 text-[16px] sm:text-xs text-[#000000] placeholder:text-[#999999] focus:outline-none focus:border-[#000000] transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="signup-password" className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                    Password
                  </label>
                  <input
                    id="signup-password"
                    type="password"
                    name="password"
                    required
                    placeholder="••••••••••••"
                    className="w-full border-b border-[#D1D1D6] bg-transparent pb-1.5 pt-1 text-[16px] sm:text-xs text-[#000000] placeholder:text-[#999999] focus:outline-none focus:border-[#000000] transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSignupPending}
                  className="mt-2 bg-[#000000] text-[#FFFFFF] w-full py-3.5 sm:py-3 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all hover:bg-[#333333] disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
                >
                  {isSignupPending ? "Sending verification code..." : "Sign up"}
                  {!isSignupPending && (
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  )}
                </button>

                <div className="mt-3 pt-3 border-t border-[#EBEBEF]">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#666666]">
                    Already have an account?{" "}
                    <Link prefetch={false}
                      href="/login"
                      className="text-[#000000] border-b border-[#000000] pb-0.5 hover:opacity-70 transition-opacity ml-1.5"
                    >
                      Log in
                    </Link>
                  </p>
                </div>
              </form>
            </>
          )}
        </main>
      </div>

      {/* RIGHT COLUMN */}
      <AuthShowcasePanel mode="signup" />
    </div>
  );
}
