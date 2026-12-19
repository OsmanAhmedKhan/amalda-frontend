import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata = createPageMetadata({
  title: "Platform Capabilities — AI Risk Detection & Word-Level Redlines",
  description:
    "Explore AMALDA Legal capabilities: automated risk and liability detection, word-level tracked redlines, universal format support, and executive legal memo exports.",
  path: "/capabilities",
});

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CTASection } from "@/components/home/CTASection";
import { Crosshair, ArrowRightLeft, FileDown, Layers, CheckCircle2 } from "lucide-react";

export default function CapabilitiesPage() {
  const supportedDocs = [
    "Master Service Agreements (MSA)",
    "Non-Disclosure Agreements (NDA)",
    "Data Processing Agreements (DPA)",
    "Software & SaaS Agreements",
    "Vendor & Supplier Contracts",
    "Employment & Contractor Agreements",
  ];

  return (
    <div className="min-h-[100dvh] bg-[#F4F4F6] flex flex-col font-sans overflow-x-clip selection:bg-[#D1D1D6] selection:text-[#000000]">
      <Header />

      <main className="flex-1 pt-10 sm:pt-14 md:pt-20">
        {/* Page Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mb-12 sm:mb-16 md:mb-24">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mb-5 sm:mb-6 border border-[#D1D1D6] bg-[#EBEBEF] text-[10px] font-bold tracking-widest uppercase text-[#666666]">
            <div className="h-1.5 w-1.5 bg-[#000000]" />
            Platform Capabilities
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light text-[#000000] tracking-tight mb-5 sm:mb-6 [text-wrap:balance]">
            Thorough review. <br className="hidden sm:block" />
            <span className="font-extrabold">Every note verified.</span>
          </h1>
          <p className="text-[#666666] max-w-2xl text-xs sm:text-sm md:text-base leading-relaxed">
            AMALDA is purpose-built for contract review—surfacing unfavorable clauses, drafting
            balanced revisions, and linking every finding directly to the original page.
          </p>
        </div>

        {/* Core Capabilities Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mb-14 sm:mb-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 md:gap-10">
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-6 sm:p-8 md:p-12 shadow-sm">
              <Crosshair className="w-6 h-6 text-[#000000] mb-5 sm:mb-6" />
              <h3 className="text-lg sm:text-xl font-bold text-[#000000] mb-3 sm:mb-4">
                Risk &amp; Liability Detection
              </h3>
              <p className="text-[#666666] text-xs sm:text-sm md:text-base leading-relaxed">
                Automatically flags uncapped indemnities, one-sided liability limits, unilateral
                amendment rights, and restrictive termination clauses with clear severity scoring.
              </p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-6 sm:p-8 md:p-12 shadow-sm">
              <ArrowRightLeft className="w-6 h-6 text-[#000000] mb-5 sm:mb-6" />
              <h3 className="text-lg sm:text-xl font-bold text-[#000000] mb-3 sm:mb-4">
                Word-Level Redlines
              </h3>
              <p className="text-[#666666] text-xs sm:text-sm md:text-base leading-relaxed">
                View exact additions and removals inline, switch to a clean reading view, and copy
                ready-to-use replacement wording in a single click.
              </p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-6 sm:p-8 md:p-12 shadow-sm">
              <Layers className="w-6 h-6 text-[#000000] mb-5 sm:mb-6" />
              <h3 className="text-lg sm:text-xl font-bold text-[#000000] mb-3 sm:mb-4">
                Universal Format Support
              </h3>
              <p className="text-[#666666] text-xs sm:text-sm md:text-base leading-relaxed">
                Upload PDFs, Word documents, spreadsheets, presentations, plain text, or scanned
                images. Every format opens cleanly in the built-in viewer with clickable page
                citations.
              </p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-6 sm:p-8 md:p-12 shadow-sm">
              <FileDown className="w-6 h-6 text-[#000000] mb-5 sm:mb-6" />
              <h3 className="text-lg sm:text-xl font-bold text-[#000000] mb-3 sm:mb-4">
                Executive Legal Memos
              </h3>
              <p className="text-[#666666] text-xs sm:text-sm md:text-base leading-relaxed">
                Export your entire review—including risk scores, tracked redlines, recommended
                next steps, and referenced pages—as a clean PDF or HTML memorandum.
              </p>
            </div>
          </div>
        </section>

        {/* Supported Documents List */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mb-14 sm:mb-20 md:mb-28">
          <div className="bg-[#EBEBEF] border border-[#D1D1D6] p-6 sm:p-10 md:p-16">
            <h3 className="text-xl sm:text-2xl font-light text-[#000000] mb-6 sm:mb-8 tracking-tight">
              Agreements Supported Out of the Box
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {supportedDocs.map((doc, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#000000] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm font-bold text-[#666666]">{doc}</span>
                </div>
              ))}
            </div>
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
