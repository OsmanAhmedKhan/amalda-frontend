import { FileText, AlertCircle, CheckCircle2, ArrowRightLeft, BookOpen } from "lucide-react";

export function TelemetrySection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pt-10 sm:pt-16 md:pt-20 pb-8 sm:pb-10">
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-6 sm:mb-8 md:mb-10 gap-3 sm:gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-[#000000] tracking-tight mb-1.5 sm:mb-2">
            Instant Risk Detection &amp; Redlines.
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-[#666666] max-w-xl">
            Inspect flagged language side by side with tracked revisions and direct page citations.
          </p>
        </div>
        <div className="flex items-center gap-2.5 px-3.5 py-2 border border-[#D1D1D6] bg-[#F4F4F6] w-full sm:w-auto justify-center md:justify-start">
          <CheckCircle2 className="w-4 h-4 text-[#000000] shrink-0" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
            Review Complete
          </span>
        </div>
      </div>

      <div className="card-vercel bg-[#F4F4F6] flex flex-col lg:flex-row">
        {/* Left: Uploaded Document View */}
        <div className="w-full lg:w-1/2 border-b lg:border-b-0 lg:border-r border-[#D1D1D6] p-5 sm:p-6 md:p-8 bg-[#EBEBEF] flex flex-col justify-between">
          <div>
            <div className="text-[10px] font-bold text-[#666666] uppercase tracking-[0.15em] mb-4 sm:mb-6 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 min-w-0">
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Master Service Agreement.pdf</span>
              </span>
              <span className="text-[9px] font-mono text-[#000000] shrink-0">Page 4 of 12</span>
            </div>

            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-4 sm:p-6 shadow-sm">
              <h4 className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
                7. Limitation of Liability
              </h4>
              <p className="text-xs sm:text-sm text-[#666666] leading-relaxed font-serif break-words">
                Client agrees to defend, indemnify, and hold harmless the Provider from and against
                claims, losses, liabilities, and legal expenses arising from the Services...
                <br />
                <br />
                <span className="bg-[#D1D1D6]/45 text-[#000000] font-medium px-1 border-b-2 border-[#000000]">
                  Provider&apos;s total liability under this agreement shall be limited to the total
                  fees paid by the Client in the one (1) month preceding the claim.
                </span>
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#D1D1D6] flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[#666666]">
            <span className="inline-flex items-center gap-1.5 text-[#000000]">
              <BookOpen className="w-3.5 h-3.5" /> Highlighted in Viewer
            </span>
            <span>Page 4 · 2 references</span>
          </div>
        </div>

        {/* Right: Risk Diagnosis & Tracked Revision */}
        <div className="w-full lg:w-1/2 p-5 sm:p-6 md:p-8 flex flex-col justify-between bg-[#FFFFFF]">
          <div>
            <div className="text-[10px] font-bold text-[#666666] uppercase tracking-[0.15em] mb-4 sm:mb-6 flex items-center justify-between gap-2">
              <span>Risk Assessment</span>
              <span className="px-2 py-0.5 bg-[#000000] text-[#FFFFFF] text-[9px]">
                High Severity
              </span>
            </div>

            <div className="bg-[#F4F4F6] border border-[#D1D1D6] p-4 sm:p-5 mb-4">
              <div className="flex items-center gap-2.5 mb-2.5">
                <AlertCircle className="w-4 h-4 text-[#000000] shrink-0" />
                <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#000000]">
                  Liability Cap Imbalance
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
                Capping total liability at a single month of fees shifts disproportionate financial
                exposure onto the Client compared to a standard twelve-month mutual cap.
              </p>
            </div>

            {/* Word-Level Redline Preview */}
            <div className="border border-[#D1D1D6] bg-[#FAFAFA] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                  <ArrowRightLeft className="w-3.5 h-3.5" /> Suggested Redline
                </span>
                <span className="text-[10px] font-mono text-[#666666]">Tracked changes</span>
              </div>
              <p className="font-serif text-xs sm:text-[13px] leading-[1.85] text-[#1A1A1A]">
                Each party&apos;s aggregate liability shall not exceed the total fees paid in the{" "}
                <del className="bg-[#EBEBEF] text-[#737373] line-through decoration-[#000000] px-1">
                  one (1) month
                </del>{" "}
                <ins className="bg-[#000000] text-[#FFFFFF] no-underline px-1.5 py-0.5 font-sans text-[11px] font-medium">
                  twelve (12) months
                </ins>{" "}
                preceding the claim.
              </p>
            </div>
          </div>

          <div className="mt-5 sm:mt-6 pt-4 border-t border-[#EBEBEF] flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-[#666666]">
            <span>Verified against source page</span>
            <span className="text-[#000000]">Ready to copy or export</span>
          </div>
        </div>
      </div>
    </section>
  );
}
