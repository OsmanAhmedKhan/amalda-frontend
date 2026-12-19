import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata = createPageMetadata({
  title: "About AMALDA Legal — Engineered by Osman Ahmed Khan",
  description:
    "Learn about AMALDA Legal, an AI contract review workspace designed and engineered by Osman Ahmed Khan for legal precision, source traceability, and private document security.",
  path: "/about",
  keywords: ["Osman Ahmed Khan", "osmankhan.pages.dev", "AMALDA Legal founder"],
});

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Cpu, Database, LayoutTemplate, ExternalLink } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-[100dvh] bg-[#F4F4F6] flex flex-col font-sans overflow-x-clip selection:bg-[#D1D1D6] selection:text-[#000000]">
      <Header />
      <main className="flex-1 pt-10 sm:pt-14 md:pt-20 pb-16 sm:pb-24">
        {/* Page Header */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 mb-12 sm:mb-16 md:mb-24">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mb-5 sm:mb-6 border border-[#D1D1D6] bg-[#EBEBEF] text-[10px] font-bold tracking-widest uppercase text-[#666666]">
            <div className="h-1.5 w-1.5 bg-[#000000]" />
            About AMALDA
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light text-[#000000] tracking-tight mb-5 sm:mb-6 [text-wrap:balance]">
            Built for clarity <br className="hidden sm:block" />
            <span className="font-extrabold">and legal precision.</span>
          </h1>
          <div className="text-xs sm:text-sm md:text-base text-[#666666] max-w-3xl leading-relaxed">
            <p>
              AMALDA Legal is a contract review workspace designed to help legal and business teams
              spot hidden risks, compare cleaner clause wording, and verify every finding directly
              against the original document.
            </p>
          </div>
        </div>

        {/* Core Team Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <h2 className="text-xl sm:text-2xl font-light text-[#000000] mb-6 sm:mb-8 tracking-tight">
            Core Team
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
            {/* Maintainer 1 */}
            <div className="border-t border-[#000000] flex flex-col h-full bg-[#FFFFFF] p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-5 sm:mb-6">
                <Cpu className="w-5 h-5 text-[#000000] shrink-0" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                  Platform Architecture
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#000000] mb-1">Osman Ahmed Khan</h3>
              <p className="text-[11px] sm:text-xs font-bold text-[#666666] mb-4 sm:mb-5 uppercase tracking-wide">
                Principal Systems Architect
              </p>
              <p className="text-[#666666] text-xs sm:text-sm leading-relaxed mb-6 sm:mb-8 flex-grow">
                Leads overall platform architecture, document retrieval accuracy, and multi-step
                legal review workflows so every finding stays grounded in the uploaded contract.
              </p>
              <div className="flex flex-wrap gap-5 border-t border-[#EBEBEF] pt-4">
                <a
                  href="https://github.com/OsmanAhmedKhan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs font-bold text-[#000000] hover:opacity-70 transition-opacity"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> GitHub
                </a>
                <a
                  href="https://www.linkedin.com/in/osman-ahmedkhan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs font-bold text-[#000000] hover:opacity-70 transition-opacity"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> LinkedIn
                </a>
              </div>
            </div>

            {/* Maintainer 2 */}
            <div className="border-t border-[#000000] flex flex-col h-full bg-[#FFFFFF] p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-5 sm:mb-6">
                <Database className="w-5 h-5 text-[#000000] shrink-0" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                  Data &amp; Security
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#000000] mb-1">
                Mohammed Khaja Pasha
              </h3>
              <p className="text-[11px] sm:text-xs font-bold text-[#666666] mb-4 sm:mb-5 uppercase tracking-wide">
                Infrastructure Engineer
              </p>
              <p className="text-[#666666] text-xs sm:text-sm leading-relaxed mb-6 sm:mb-8 flex-grow">
                Builds and maintains the private document vault, background file processing, account
                isolation, and secure storage controls across the platform.
              </p>
              <div className="flex flex-wrap gap-5 border-t border-[#EBEBEF] pt-4">
                <a
                  href="https://github.com/khajubhai2005"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs font-bold text-[#000000] hover:opacity-70 transition-opacity"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> GitHub
                </a>
                <a
                  href="https://www.linkedin.com/in/mohammed-khaja-pasha-78762528b"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs font-bold text-[#000000] hover:opacity-70 transition-opacity"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> LinkedIn
                </a>
              </div>
            </div>

            {/* Maintainer 3 */}
            <div className="border-t border-[#000000] flex flex-col h-full bg-[#FFFFFF] p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-5 sm:mb-6">
                <LayoutTemplate className="w-5 h-5 text-[#000000] shrink-0" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                  Product Experience
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#000000] mb-1">
                Narla Gopikrishna
              </h3>
              <p className="text-[11px] sm:text-xs font-bold text-[#666666] mb-4 sm:mb-5 uppercase tracking-wide">
                Client Systems Architect
              </p>
              <p className="text-[#666666] text-xs sm:text-sm leading-relaxed mb-6 sm:mb-8 flex-grow">
                Designs and engineers the AMALDA workspace interface, interactive document viewer,
                redline comparison experience, and responsive design system.
              </p>
              <div className="flex flex-wrap gap-5 border-t border-[#EBEBEF] pt-4">
                <a
                  href="https://github.com/Gopi-13-svg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs font-bold text-[#000000] hover:opacity-70 transition-opacity"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> GitHub
                </a>
                <a
                  href="https://www.linkedin.com/in/narla-gopikrishna-5b760738a"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs font-bold text-[#000000] hover:opacity-70 transition-opacity"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> LinkedIn
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
