import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata = createPageMetadata({
  title: "How It Works — 4-Step AI Contract Review Workflow",
  description:
    "See how AMALDA Legal transforms contract review in four steps: upload any format, run targeted multi-agent risk audits, compare redlines, and export cited legal memos.",
  path: "/how-it-works",
});

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CTASection } from "@/components/home/CTASection";
import { UploadCloud, ShieldAlert, ArrowRightLeft, FileCheck2 } from "lucide-react";

const STEPS = [
  {
    num: "1",
    icon: UploadCloud,
    title: "Upload Any Format—or Try a Sample",
    desc: "Upload PDFs, Word contracts, spreadsheets, presentations, plain text, or scanned images into your private workspace. Want to test first? Load our built-in Sample NDA in a single click.",
  },
  {
    num: "2",
    icon: ShieldAlert,
    title: "Targeted Risk Review",
    desc: "AMALDA evaluates your agreement across financial exposure, termination terms, and compliance obligations—respecting the contract's stated governing law and highlighting the highest-priority clauses.",
  },
  {
    num: "3",
    icon: ArrowRightLeft,
    title: "Compare Tracked Redlines",
    desc: "Inspect word-level tracked changes showing exactly what to remove and what to add, toggle to a clean reading view, and copy ready-to-use replacement clauses in one click.",
  },
  {
    num: "4",
    icon: FileCheck2,
    title: "Verify & Export Legal Memos",
    desc: "Click any page citation to jump straight to the highlighted passage in the document viewer. When you're ready to share, export a structured executive legal memorandum as a PDF or HTML report.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-[100dvh] bg-[#F4F4F6] flex flex-col font-sans overflow-x-clip selection:bg-[#D1D1D6] selection:text-[#000000]">
      <Header />

      <main className="flex-1 pt-10 sm:pt-14 md:pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mb-12 sm:mb-16 md:mb-24">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mb-5 sm:mb-6 border border-[#D1D1D6] bg-[#EBEBEF] text-[10px] font-bold tracking-widest uppercase text-[#666666]">
            <div className="h-1.5 w-1.5 bg-[#000000]" />
            How It Works
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light text-[#000000] tracking-tight mb-5 sm:mb-6 [text-wrap:balance]">
            From upload to <br className="hidden sm:block" />
            <span className="font-extrabold">clear decisions.</span>
          </h1>
          <p className="text-[#666666] max-w-2xl text-xs sm:text-sm md:text-base leading-relaxed">
            AMALDA removes the friction from contract review with a straightforward four-step
            workflow built for speed, accuracy, and full transparency.
          </p>
        </div>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mb-14 sm:mb-20 md:mb-28">
          <div className="flex flex-col">
            {STEPS.map(({ num, icon: Icon, title, desc }, idx) => (
              <div
                key={num}
                className={`flex flex-col md:flex-row items-start gap-5 sm:gap-8 md:gap-16 border-t border-[#D1D1D6] py-8 sm:py-10 md:py-16 ${
                  idx === STEPS.length - 1 ? "border-b" : ""
                }`}
              >
                <div className="w-11 h-11 sm:w-12 sm:h-12 md:w-16 md:h-16 bg-[#000000] flex items-center justify-center shrink-0 text-[#F4F4F6] font-bold text-lg sm:text-xl">
                  {num}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-3 sm:mb-4">
                    <Icon className="w-5 h-5 text-[#000000] shrink-0" />
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-[#000000] tracking-tight">
                      {title}
                    </h3>
                  </div>
                  <p className="text-[#666666] text-xs sm:text-sm md:text-base leading-relaxed max-w-3xl">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-8 md:mt-16">
          <CTASection />
        </div>
      </main>

      <Footer />
    </div>
  );
}
