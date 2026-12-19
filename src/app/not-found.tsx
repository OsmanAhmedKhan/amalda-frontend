"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Scale, ArrowLeft, ArrowRight } from "lucide-react";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-[100svh] w-full bg-[#FFFFFF] text-[#0A0A0A] font-sans antialiased selection:bg-[#0A0A0A] selection:text-[#FFFFFF] flex flex-col justify-between relative">
      {/* Subtle architectural radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(10,10,10,0.04),transparent_70%)]"
      />

      {/* Minimal Header */}
      <header className="relative z-10 h-16 px-4 sm:px-10 lg:px-14 flex items-center shrink-0 w-full">
        <Link
          href="/dashboard"
          prefetch={false}
          className="inline-flex items-center gap-2.5 group"
        >
          <div className="h-6 w-6 bg-[#0A0A0A] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-95">
            <Scale className="h-3 w-3 text-[#FFFFFF]" strokeWidth={2} />
          </div>
          <span className="font-semibold text-xs tracking-tight text-[#0A0A0A]">
            AMALDA Legal
          </span>
        </Link>
      </header>

      {/* Center Stage */}
      <main className="relative z-10 flex-1 w-full flex items-start sm:items-center justify-center px-4 sm:px-10 pt-14 pb-10 sm:py-16">
        <div className="w-full max-w-lg text-center flex flex-col items-center">
          <span className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#8E8E93] mb-4 sm:mb-5">
            404
          </span>

          <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[#0A0A0A] leading-[1.08] mb-4 sm:mb-5">
            Page not found.
          </h1>

          <p className="text-xs sm:text-[15px] text-[#525252] leading-relaxed max-w-md mb-8 sm:mb-10">
            The page you&apos;re looking for doesn&apos;t exist or may have been moved.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
            <Link
              href="/dashboard"
              prefetch={false}
              className="min-h-[44px] h-11 px-6 bg-[#0A0A0A] hover:bg-[#242424] active:bg-[#000000] text-[#FFFFFF] text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors group w-full sm:w-auto"
            >
              <span>Return to Overview</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <button
              type="button"
              onClick={() => router.back()}
              className="min-h-[44px] h-11 px-6 bg-[#FFFFFF] hover:bg-[#F5F5F7] active:bg-[#EBEBEF] border border-[#E2E2E6] hover:border-[#0A0A0A] text-[#0A0A0A] text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer w-full sm:w-auto"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Go back</span>
            </button>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 w-full px-4 sm:px-10 lg:px-14 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex items-center justify-between text-xs text-[#8E8E93] shrink-0">
        <span>AMALDA Legal</span>
        <span>© {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
}
