"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, ArrowLeft } from "lucide-react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AMALDA Error Boundary]", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#FAFAFA]">
      <div className="w-full max-w-md bg-[#FFFFFF] border border-[#D1D1D6] p-8 text-center shadow-sm">
        <div className="w-12 h-12 mx-auto bg-[#FFF0F0] border border-[#FFCCCC] flex items-center justify-center mb-4">
          <AlertTriangle className="w-5 h-5 text-[#CC0000]" />
        </div>
        <h1 className="text-xl font-light text-[#000000] tracking-tight mb-2">
          Something went <span className="font-bold">wrong.</span>
        </h1>
        <p className="text-xs text-[#666666] leading-relaxed mb-6">
          An unexpected error occurred while processing your request. Please try again or return to
          your workspace.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="min-h-[44px] px-5 py-2.5 bg-[#000000] text-[#FFFFFF] text-[10px] font-bold uppercase tracking-widest inline-flex items-center justify-center gap-2 hover:bg-[#262626] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Try Again
          </button>
          <Link
            href="/dashboard"
            className="min-h-[44px] px-5 py-2.5 bg-[#FFFFFF] border border-[#D1D1D6] text-[#000000] text-[10px] font-bold uppercase tracking-widest inline-flex items-center justify-center gap-2 hover:bg-[#F4F4F6] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
