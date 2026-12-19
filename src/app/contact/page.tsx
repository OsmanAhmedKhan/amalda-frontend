import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata = createPageMetadata({
  title: "Contact Osman Ahmed Khan & AMALDA Legal",
  description:
    "Get in touch with Osman Ahmed Khan and the AMALDA Legal team for enterprise inquiries, custom integrations, or technical questions.",
  path: "/contact",
});

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Network, Server, MonitorSmartphone, Activity, ExternalLink } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="min-h-[100dvh] bg-[#F4F4F6] flex flex-col font-sans overflow-x-clip selection:bg-[#D1D1D6] selection:text-[#000000]">
      <Header />
      <main className="flex-1 pt-10 sm:pt-14 md:pt-20 pb-16 sm:pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 mb-12 sm:mb-16 md:mb-20">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mb-5 sm:mb-6 border border-[#D1D1D6] bg-[#EBEBEF] text-[10px] font-bold tracking-widest uppercase text-[#666666]">
            <div className="h-1.5 w-1.5 bg-[#000000]" />
            Contact
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light text-[#000000] tracking-tight mb-5 sm:mb-6 [text-wrap:balance]">
            Get in <span className="font-extrabold">touch.</span>
          </h1>
          <p className="text-[#666666] max-w-2xl text-xs sm:text-sm md:text-base leading-relaxed">
            Reach out directly to the team behind AMALDA Legal for enterprise inquiries, custom
            integrations, or technical questions.
          </p>
        </div>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="flex flex-col border border-[#D1D1D6] bg-[#FFFFFF] shadow-sm">
            <div className="flex flex-col md:flex-row border-b border-[#D1D1D6]">
              {/* Platform Architecture */}
              <div className="p-6 sm:p-8 md:p-12 md:w-1/2 border-b md:border-b-0 md:border-r border-[#D1D1D6]">
                <div className="flex items-center gap-3 mb-4">
                  <Network className="w-5 h-5 text-[#000000] shrink-0" />
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                    Platform Architecture
                  </h3>
                </div>
                <p className="text-[#666666] text-xs sm:text-sm mb-6 sm:mb-8 leading-relaxed">
                  Questions about contract analysis workflows, document retrieval, or enterprise
                  deployments.
                </p>
                <div className="flex flex-wrap gap-6">
                  <a
                    href="https://github.com/OsmanAhmedKhan"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs font-bold text-[#000000] hover:text-[#666666] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> GitHub
                  </a>
                  <a
                    href="https://www.linkedin.com/in/osman-ahmedkhan"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs font-bold text-[#000000] hover:text-[#666666] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> LinkedIn
                  </a>
                </div>
              </div>

              {/* Data & Security */}
              <div className="p-6 sm:p-8 md:p-12 md:w-1/2">
                <div className="flex items-center gap-3 mb-4">
                  <Server className="w-5 h-5 text-[#000000] shrink-0" />
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                    Data &amp; Security
                  </h3>
                </div>
                <p className="text-[#666666] text-xs sm:text-sm mb-6 sm:mb-8 leading-relaxed">
                  Questions about private document storage, file processing, or account security
                  controls.
                </p>
                <div className="flex flex-wrap gap-6">
                  <a
                    href="https://github.com/khajubhai2005"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs font-bold text-[#000000] hover:text-[#666666] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> GitHub
                  </a>
                  <a
                    href="https://www.linkedin.com/in/mohammed-khaja-pasha-78762528b"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs font-bold text-[#000000] hover:text-[#666666] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> LinkedIn
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-col md:flex-row">
              {/* Product Experience */}
              <div className="p-6 sm:p-8 md:p-12 md:w-1/2 border-b md:border-b-0 md:border-r border-[#D1D1D6]">
                <div className="flex items-center gap-3 mb-4">
                  <MonitorSmartphone className="w-5 h-5 text-[#000000] shrink-0" />
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                    Product Experience
                  </h3>
                </div>
                <p className="text-[#666666] text-xs sm:text-sm mb-6 sm:mb-8 leading-relaxed">
                  Questions about the web workspace, document viewer, or interface customization.
                </p>
                <div className="flex flex-wrap gap-6">
                  <a
                    href="https://github.com/Gopi-13-svg"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs font-bold text-[#000000] hover:text-[#666666] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> GitHub
                  </a>
                  <a
                    href="https://www.linkedin.com/in/narla-gopikrishna-5b760738a"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs font-bold text-[#000000] hover:text-[#666666] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> LinkedIn
                  </a>
                </div>
              </div>

              {/* Platform Status */}
              <div className="p-6 sm:p-8 md:p-12 md:w-1/2 bg-[#F4F4F6] flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-4">
                  <Activity className="w-5 h-5 text-[#000000] shrink-0" />
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                    Platform Status
                  </h3>
                </div>
                <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-6 shadow-sm">
                  <p className="text-[#000000] text-xs sm:text-sm font-bold mb-2">
                    AMALDA Legal Workspace
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 bg-[#008800] animate-pulse shrink-0" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#666666]">
                      All Systems Operational
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
