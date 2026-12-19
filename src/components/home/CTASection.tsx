import { ArrowRight, Building2, Shield, ArrowRightLeft, Link2, Zap } from "lucide-react";
import Link from "next/link";

export function CTASection() {
  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pb-10 md:pb-12">
      <div className="relative group">
        <div className="absolute -inset-1 sm:-inset-1.5 bg-[#000000] opacity-5 blur-md sm:blur-lg transition-opacity duration-500 group-hover:opacity-10 pointer-events-none" />

        <div className="w-full flex flex-col md:flex-row border border-[#000000] bg-[#F4F4F6] relative overflow-hidden shadow-xl z-10">
          {/* Architectural Corner Brackets */}
          <div className="absolute top-0 left-0 w-4 h-4 sm:w-6 sm:h-6 border-t-2 border-l-2 border-[#000000] z-20 m-1.5 sm:m-2 pointer-events-none" />
          <div className="absolute top-0 right-0 w-4 h-4 sm:w-6 sm:h-6 border-t-2 border-r-2 border-[#000000] z-20 m-1.5 sm:m-2 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-4 h-4 sm:w-6 sm:h-6 border-b-2 border-l-2 border-[#000000] z-20 m-1.5 sm:m-2 pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-4 h-4 sm:w-6 sm:h-6 border-b-2 border-r-2 border-[#000000] z-20 m-1.5 sm:m-2 pointer-events-none" />

          <div
            className="absolute inset-0 pointer-events-none z-0 opacity-30"
            style={{
              backgroundImage: `linear-gradient(to right, #D1D1D6 1px, transparent 1px), linear-gradient(to bottom, #D1D1D6 1px, transparent 1px)`,
              backgroundSize: "3rem 3rem",
              backgroundPosition: "center center",
            }}
          />

          {/* LEFT COLUMN */}
          <div className="w-full md:w-[55%] lg:w-3/5 px-5 py-8 sm:px-8 sm:py-10 md:p-10 lg:p-16 flex flex-col items-start text-left border-b md:border-b-0 md:border-r border-[#000000] bg-[#F4F4F6]/95 backdrop-blur-sm relative z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mb-5 sm:mb-6 border border-[#000000] bg-[#000000] text-[9px] sm:text-[10px] font-bold tracking-widest uppercase text-[#FFFFFF] shadow-sm">
              <Zap className="h-3 w-3 text-[#FFFFFF]" />
              AMALDA Legal
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light text-[#000000] tracking-tight mb-4 sm:mb-6 [text-wrap:balance]">
              Free to start. <br className="hidden sm:block" />
              <span className="font-extrabold">Built to scale.</span>
            </h2>

            <p className="text-xs sm:text-sm md:text-base text-[#666666] mb-7 sm:mb-10 max-w-lg leading-relaxed [text-wrap:balance]">
              Create a free workspace to review contracts immediately—or load our built-in Sample
              NDA in one click. For organizations needing custom workflows or dedicated support,
              our team is ready to help.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Link
                href="/signup"
                prefetch={false}
                className="bg-[#000000] text-[#F4F4F6] px-5 py-3 sm:px-6 sm:py-3.5 text-[10px] sm:text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2.5 transition-all hover:bg-[#333333] hover:shadow-lg hover:-translate-y-0.5 w-full sm:w-auto"
              >
                Start for Free
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>

              <Link
                href="/about"
                prefetch={false}
                className="bg-[#FFFFFF] border border-[#000000] text-[#000000] px-5 py-3 sm:px-6 sm:py-3.5 text-[10px] sm:text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2.5 transition-colors hover:bg-[#EBEBEF] w-full sm:w-auto shadow-sm"
              >
                <Building2 className="h-3.5 w-3.5 text-[#666666] shrink-0" />
                Contact Enterprise Team
              </Link>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="w-full md:w-[45%] lg:w-2/5 bg-[#EBEBEF]/80 backdrop-blur-sm relative z-10 flex flex-col justify-center px-5 py-8 sm:p-8 md:p-10 lg:p-12">
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-6 lg:p-8 w-full shadow-sm relative group-hover:shadow-md transition-shadow duration-500">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#000000] mb-5 sm:mb-6 border-b border-[#EBEBEF] pb-3 sm:pb-4 flex items-center gap-2">
                <Zap className="w-3.5 h-3.5" /> Core Capabilities
              </div>

              <div className="space-y-5 sm:space-y-6">
                <div className="flex items-start gap-3 sm:gap-4">
                  <ArrowRightLeft className="w-4 h-4 text-[#000000] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#000000] mb-1">
                      Tracked Redlines &amp; Memos
                    </div>
                    <div className="text-xs sm:text-[11px] text-[#666666] leading-relaxed">
                      Compare word-level revisions, copy clean replacement clauses, and export
                      executive review memos.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 sm:gap-4">
                  <Link2 className="w-4 h-4 text-[#000000] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#000000] mb-1">
                      Source-Verified Citations
                    </div>
                    <div className="text-xs sm:text-[11px] text-[#666666] leading-relaxed">
                      Every flagged risk jumps directly to the exact highlighted passage in the
                      document viewer.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 sm:gap-4">
                  <Shield className="w-4 h-4 text-[#000000] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#000000] mb-1">
                      Private Isolated Vault
                    </div>
                    <div className="text-xs sm:text-[11px] text-[#666666] leading-relaxed">
                      Your contracts remain isolated to your account, encrypted at rest and in
                      transit, and never used to train models.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
