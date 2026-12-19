import { ArrowRight, BookOpen, Shield, FileText, ArrowRightLeft } from "lucide-react";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pt-3 md:pt-4">
      <div className="w-full flex flex-col md:flex-row border border-[#D1D1D6] bg-[#F4F4F6] relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none z-0 opacity-30"
          style={{
            backgroundImage: `linear-gradient(to right, #D1D1D6 1px, transparent 1px), linear-gradient(to bottom, #D1D1D6 1px, transparent 1px)`,
            backgroundSize: "3rem 3rem",
            backgroundPosition: "center center",
          }}
        />

        {/* LEFT COLUMN */}
        <div className="w-full md:w-[55%] lg:w-3/5 px-5 py-7 sm:px-8 sm:py-9 md:px-8 lg:px-12 lg:py-12 flex flex-col items-start text-left border-b md:border-b-0 md:border-r border-[#D1D1D6] bg-[#F4F4F6]/95 backdrop-blur-sm relative z-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mb-4 border border-[#D1D1D6] bg-[#EBEBEF] text-[9px] sm:text-[10px] font-bold tracking-widest uppercase text-[#666666]">
            <div className="h-1.5 w-1.5 bg-[#000000]" />
            AMALDA Legal
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-light tracking-tight leading-[1.08] mb-3.5 sm:mb-4 text-[#000000] [text-wrap:balance]">
            The clearest way to review <br className="hidden sm:block" />
            <span className="font-extrabold text-[#000000]">legal contracts.</span>
          </h1>

          <p className="text-xs sm:text-sm md:text-base text-[#666666] max-w-xl font-normal mb-6 leading-relaxed [text-wrap:balance]">
            Upload any agreement—PDF, Word, spreadsheet, presentation, or scanned page—to surface
            hidden liabilities, compare word-level redlines, and verify every note directly against
            the original text.
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 w-full sm:w-auto">
            <Link
              href="/analyze"
              prefetch={false}
              className="bg-[#000000] text-[#F4F4F6] px-5 py-3 sm:px-6 sm:py-3.5 text-[10px] sm:text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2.5 transition-colors hover:bg-[#333333] w-full sm:w-auto"
            >
              Start Reviewing
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>

            <Link
              href="/how-it-works"
              prefetch={false}
              className="bg-[#FFFFFF] border border-[#D1D1D6] text-[#000000] px-5 py-3 sm:px-6 sm:py-3.5 text-[10px] sm:text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2.5 transition-colors hover:border-[#000000] w-full sm:w-auto"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#666666] shrink-0" />
              See How It Works
            </Link>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-1.5 sm:gap-2 text-[#666666] text-[9px] sm:text-[10px] uppercase font-bold tracking-widest w-full">
            <div className="flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-[#000000] shrink-0" />
              <span className="text-[#000000]">Private Workspace</span>
            </div>
            <span className="text-[#D1D1D6] hidden sm:inline px-1">|</span>
            <span className="opacity-90 sm:opacity-100">
              Your documents are never used to train models
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Clause Redline Card */}
        <div className="w-full md:w-[45%] lg:w-2/5 bg-[#EBEBEF]/80 backdrop-blur-sm relative z-10 flex flex-col justify-center items-center py-8 px-4 sm:p-8 lg:p-10">
          <div className="w-full max-w-[320px] bg-[#FFFFFF] border border-[#000000] shadow-sm flex flex-col justify-between">
            <div className="px-3.5 py-2.5 border-b border-[#E5E5EA] bg-[#FAFAFA] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-3.5 h-3.5 text-[#000000] shrink-0" />
                <span className="text-[11px] font-semibold text-[#000000] truncate">
                  Mutual_NDA.pdf
                </span>
              </div>
              <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-[#000000] text-[#FFFFFF] shrink-0">
                High Risk
              </span>
            </div>

            <div className="p-4">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#666666] mb-2.5">
                <ArrowRightLeft className="w-3 h-3 text-[#000000]" />
                <span>Tracked Revision</span>
              </div>
              <p className="font-serif text-xs leading-[1.8] text-[#1A1A1A]">
                Confidentiality obligations shall continue{" "}
                <del className="bg-[#F4F4F6] text-[#737373] line-through decoration-[#000000] px-1">
                  in perpetuity without expiration
                </del>{" "}
                <ins className="bg-[#000000] text-[#FFFFFF] no-underline px-1.5 py-0.5 font-sans text-[11px] font-medium">
                  for three (3) years from disclosure
                </ins>
                .
              </p>
            </div>

            <div className="px-3.5 py-2.5 bg-[#FAFAFA] border-t border-[#E5E5EA] flex items-center justify-between text-[10px] font-semibold">
              <span className="text-[#666666]">Verified · Page 1</span>
              <span className="text-[#000000]">Clean clause ready</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
