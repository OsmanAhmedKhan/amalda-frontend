import {
  BookOpen,
  Layers,
  ShieldCheck,
  Link2,
  CheckCircle2,
  FileDown,
} from "lucide-react";

export function ArchitectureSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pb-12 sm:pb-16 md:pb-20" id="platform">
      <div className="mb-8 sm:mb-10 md:mb-12">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-[#000000] mb-2 tracking-tight">
          Built for Legal Teams.
        </h2>
        <p className="text-xs sm:text-sm md:text-base text-[#666666] max-w-2xl leading-relaxed font-normal">
          Skip manual line-by-line reading. AMALDA surfaces critical exposures, drafts clean
          revisions, and links every finding back to your contract.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        {/* Large Feature */}
        <div className="md:col-span-2 card-vercel p-5 sm:p-6 md:p-10 flex flex-col justify-between group">
          <div>
            <div className="h-8 w-8 md:h-10 md:w-10 bg-[#000000] flex items-center justify-center mb-5 sm:mb-6">
              <BookOpen className="h-4 w-4 md:h-5 md:w-5 text-[#F4F4F6]" strokeWidth={2} />
            </div>
            <h3 className="text-xl md:text-2xl font-light text-[#000000] mb-2.5 tracking-tight">
              Clause-Level Risk &amp; Redline Review
            </h3>
            <p className="text-xs sm:text-sm md:text-base text-[#666666] leading-relaxed mb-6 max-w-lg">
              Specialized review checks evaluate financial exposure, termination traps, and
              compliance gaps—then generate word-level tracked revisions you can copy in one click.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 border-t border-[#D1D1D6] pt-4 sm:pt-6 mt-2">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#000000] shrink-0" />
              <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#000000]">
                Word-Level Redline Diffs
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#000000] shrink-0" />
              <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#000000]">
                Jurisdiction-Aware Analysis
              </span>
            </div>
          </div>
        </div>

        {/* Tall Feature */}
        <div className="md:col-span-1 card-vercel p-5 sm:p-6 md:p-10 bg-[#F4F4F6] group flex flex-col">
          <div className="h-8 w-8 md:h-10 md:w-10 bg-[#FFFFFF] border border-[#D1D1D6] flex items-center justify-center mb-5 sm:mb-6">
            <Layers className="h-4 w-4 md:h-5 md:w-5 text-[#000000]" strokeWidth={2} />
          </div>
          <h3 className="text-xl md:text-2xl font-light text-[#000000] mb-2.5 tracking-tight">
            Every Format, Ready Fast
          </h3>
          <p className="text-xs sm:text-sm md:text-base text-[#666666] leading-relaxed mb-6">
            Upload PDFs, Word agreements, spreadsheets, presentations, or scanned pages—or test
            immediately with our built-in Sample NDA.
          </p>
          <div className="mt-auto bg-[#FFFFFF] border border-[#D1D1D6] p-3.5 w-full">
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {["PDF", "DOCX", "XLSX", "PPTX", "TIFF"].map((fmt) => (
                <span
                  key={fmt}
                  className="px-1.5 py-0.5 bg-[#F4F4F6] border border-[#D1D1D6] text-[9px] font-mono font-bold text-[#000000]"
                >
                  {fmt}
                </span>
              ))}
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#666666]">
              Instant viewer &amp; keyboard search
            </p>
          </div>
        </div>

        {/* Wide Feature */}
        <div className="md:col-span-3 card-vercel p-5 sm:p-6 md:p-10 bg-[#F4F4F6] group relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 md:p-10 opacity-5 pointer-events-none">
            <ShieldCheck className="w-28 h-28 sm:w-36 sm:h-36 md:w-64 md:h-64 text-[#000000]" strokeWidth={1} />
          </div>
          <div className="relative z-10 max-w-3xl">
            <div className="h-8 w-8 md:h-10 md:w-10 bg-[#FFFFFF] border border-[#D1D1D6] flex items-center justify-center mb-5 sm:mb-6">
              <Link2 className="h-4 w-4 md:h-5 md:w-5 text-[#000000]" strokeWidth={2} />
            </div>
            <h3 className="text-xl md:text-2xl font-light text-[#000000] mb-2.5 tracking-tight">
              Interactive Citations &amp; Executive Memos
            </h3>
            <p className="text-xs sm:text-sm md:text-base text-[#666666] leading-relaxed mb-6 sm:mb-8">
              Never review blindly. Click any page citation to jump straight to the highlighted
              passage in the document viewer, then export a structured legal memorandum ready to
              share with stakeholders.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2.5 bg-[#FFFFFF] border border-[#D1D1D6] px-3.5 py-2.5">
                <div className="w-1 h-4 bg-[#000000] shrink-0" />
                <span className="text-[11px] font-semibold text-[#000000]">
                  Page 4 · 3 verified references
                </span>
              </div>
              <div className="flex items-center gap-2 bg-[#000000] text-[#FFFFFF] px-3.5 py-2.5">
                <FileDown className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[10px] font-bold uppercase tracking-widest">
                  Export Legal Memo
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
