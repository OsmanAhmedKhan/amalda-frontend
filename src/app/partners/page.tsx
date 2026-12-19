import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata = createPageMetadata({
  title: "Partners & Engineering Standards",
  description:
    "Collaborate with AMALDA Legal on source-grounded legal AI workflows, enterprise integrations, and high-reliability engineering standards.",
  path: "/partners",
});

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ShieldCheck, Code2, Workflow, GitPullRequest } from "lucide-react";

export default function PartnersPage() {
  return (
    <div className="min-h-[100dvh] bg-[#F4F4F6] flex flex-col font-sans overflow-x-clip selection:bg-[#D1D1D6] selection:text-[#000000]">
      <Header />
      <main className="flex-1 pt-10 sm:pt-14 md:pt-20 pb-16 sm:pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 mb-12 sm:mb-16 md:mb-24">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mb-5 sm:mb-6 border border-[#D1D1D6] bg-[#EBEBEF] text-[10px] font-bold tracking-widest uppercase text-[#666666]">
            <div className="h-1.5 w-1.5 bg-[#000000]" />
            Partners &amp; Contributors
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light text-[#000000] tracking-tight mb-5 sm:mb-6 [text-wrap:balance]">
            Build with <br className="hidden sm:block" />
            <span className="font-extrabold">AMALDA Legal.</span>
          </h1>
          <p className="text-[#666666] max-w-2xl text-xs sm:text-sm md:text-base leading-relaxed">
            We collaborate with legal teams, technology partners, and engineering contributors who
            share our commitment to accurate, transparent, and private contract review.
          </p>
        </div>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 md:gap-12">
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-6 sm:p-8 md:p-12 shadow-sm flex flex-col">
              <div className="flex items-center gap-3 mb-5 sm:mb-6">
                <ShieldCheck className="w-6 h-6 text-[#000000] shrink-0" />
                <h3 className="text-lg sm:text-xl font-bold text-[#000000]">
                  Source-Grounded Accuracy
                </h3>
              </div>
              <p className="text-[#666666] text-xs sm:text-sm leading-relaxed mb-6 sm:mb-8 flex-grow">
                Every review workflow in AMALDA is designed to tie insights directly back to
                verifiable text in the uploaded document. All partner integrations and contributions
                follow this same standard of traceability.
              </p>
              <div className="border-t border-[#EBEBEF] pt-5 sm:pt-6">
                <a
                  href="https://github.com/OsmanAhmedKhan/amalda-backend#system-architecture"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#000000] hover:text-[#666666] transition-colors"
                >
                  <Workflow className="w-4 h-4" /> View Architecture Overview
                </a>
              </div>
            </div>

            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-6 sm:p-8 md:p-12 shadow-sm flex flex-col">
              <div className="flex items-center gap-3 mb-5 sm:mb-6">
                <Code2 className="w-6 h-6 text-[#000000] shrink-0" />
                <h3 className="text-lg sm:text-xl font-bold text-[#000000]">
                  Engineering Standards
                </h3>
              </div>
              <p className="text-[#666666] text-xs sm:text-sm leading-relaxed mb-6 sm:mb-8 flex-grow">
                Contributions follow strict type safety, clean modular separation, and thorough
                review practices to keep the platform reliable, secure, and maintainable.
              </p>
              <div className="border-t border-[#EBEBEF] pt-5 sm:pt-6">
                <a
                  href="https://github.com/OsmanAhmedKhan/amalda-backend/blob/main/CONTRIBUTING.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#000000] hover:text-[#666666] transition-colors"
                >
                  <GitPullRequest className="w-4 h-4" /> Contribution Guide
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
