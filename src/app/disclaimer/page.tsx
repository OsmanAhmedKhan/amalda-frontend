import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata = createPageMetadata({
  title: "Legal Disclaimer",
  description: "Important legal disclaimer regarding automated contract analysis on the AMALDA Legal platform.",
  path: "/disclaimer",
});

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AlertTriangle, Briefcase, FileSearch, ShieldAlert } from "lucide-react";

export default function DisclaimerPage() {
  return (
    <div className="min-h-[100dvh] bg-[#F4F4F6] flex flex-col font-sans overflow-x-clip selection:bg-[#D1D1D6] selection:text-[#000000]">
      <Header />
      <main className="flex-1 pt-10 sm:pt-14 md:pt-20 pb-16 sm:pb-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mb-5 sm:mb-6 border border-[#000000] bg-[#000000] text-[10px] font-bold tracking-widest uppercase text-[#FFFFFF]">
            <AlertTriangle className="h-3 w-3 text-[#FFFFFF]" />
            Important Notice
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-light text-[#000000] tracking-tight mb-4">
            Legal <span className="font-extrabold">Disclaimer.</span>
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#999999]">
            Effective Date: December 13, 2026
          </p>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 mb-10 sm:mb-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#FFF4F4] border border-[#FFCCCC] p-5 sm:p-6 shadow-sm flex items-start gap-3.5 sm:gap-4">
              <Briefcase className="w-5 h-5 text-[#CC0000] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#CC0000] mb-1.5">
                  Not a Law Firm
                </h3>
                <p className="text-[#993333] text-xs leading-relaxed">
                  AMALDA Legal is a software platform. We do not provide legal advice or legal
                  representation.
                </p>
              </div>
            </div>
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-6 shadow-sm flex items-start gap-3.5 sm:gap-4">
              <ShieldAlert className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#000000] mb-1.5">
                  No Attorney-Client Relationship
                </h3>
                <p className="text-[#666666] text-xs leading-relaxed">
                  Using this software does not create an attorney-client relationship or establish
                  attorney-client privilege.
                </p>
              </div>
            </div>
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-6 shadow-sm flex items-start gap-3.5 sm:gap-4">
              <FileSearch className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#000000] mb-1.5">
                  Human Review Required
                </h3>
                <p className="text-[#666666] text-xs leading-relaxed">
                  AMALDA highlights potential risks and suggests revisions, but a qualified
                  attorney must review all outputs before you act on them.
                </p>
              </div>
            </div>
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-6 shadow-sm flex items-start gap-3.5 sm:gap-4">
              <AlertTriangle className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#000000] mb-1.5">
                  Automated Limits
                </h3>
                <p className="text-[#666666] text-xs leading-relaxed">
                  Automated analysis may miss nuances in unusual clauses or newly enacted local
                  regulations.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-8 md:p-12 shadow-sm text-[#333333] break-words">
            <p className="text-xs sm:text-sm leading-relaxed mb-8 sm:mb-10 font-bold text-[#000000]">
              Please read this disclaimer carefully before using the AMALDA Legal platform. By
              using the service, you acknowledge and agree to the following terms.
            </p>

            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
              1. Software Tool, Not Legal Advice
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed mb-7 sm:mb-8">
              AMALDA Legal is an automated contract review and document analysis tool.{" "}
              <strong>AMALDA Legal is not a law firm.</strong> The risk assessments, suggested
              redlines, and exported memos generated by the platform do not constitute formal legal
              advice, legal opinions, or representation.
            </p>

            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
              2. No Attorney-Client Relationship
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed mb-7 sm:mb-8">
              Using AMALDA Legal—including uploading confidential contracts to your private
              workspace—does not create an attorney-client relationship between you and AMALDA
              Legal. While your files are protected by strict access isolation and encryption,
              interactions with the platform are not covered by attorney-client privilege.
            </p>

            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
              3. Mandatory Professional Verification
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed mb-7 sm:mb-8">
              AMALDA is designed to support legal review, not replace human judgment. Automated
              systems can misread context, miss industry-specific exceptions, or misinterpret
              poorly drafted language.
              <br />
              <br />
              <strong>You must not rely solely on AMALDA&apos;s output.</strong> All findings,
              suggested revisions, and citations must be independently verified by a qualified,
              licensed attorney before signing or amending any agreement.
            </p>

            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
              4. Jurisdictional Considerations
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed">
              Laws and court precedents evolve continuously and vary significantly across
              jurisdictions. Always verify how local statutes and regulations apply to your
              specific agreement.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
