import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata = createPageMetadata({
  title: "Terms of Service",
  description: "Terms of Service governing access to and use of the AMALDA Legal contract review platform.",
  path: "/terms",
});

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Scale, ShieldCheck, FileText, Trash2 } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-[100dvh] bg-[#F4F4F6] flex flex-col font-sans overflow-x-clip selection:bg-[#D1D1D6] selection:text-[#000000]">
      <Header />
      <main className="flex-1 pt-10 sm:pt-14 md:pt-20 pb-16 sm:pb-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mb-5 sm:mb-6 border border-[#D1D1D6] bg-[#EBEBEF] text-[10px] font-bold tracking-widest uppercase text-[#666666]">
            <div className="h-1.5 w-1.5 bg-[#000000]" />
            Legal Agreement
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-light text-[#000000] tracking-tight mb-4">
            Terms of <span className="font-extrabold">Service.</span>
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#999999]">
            Effective Date: December 13, 2026
          </p>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 mb-10 sm:mb-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-6 shadow-sm flex items-start gap-3.5 sm:gap-4">
              <Scale className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#000000] mb-1.5">
                  Professional Workspace
                </h3>
                <p className="text-[#666666] text-xs leading-relaxed">
                  AMALDA Legal is built for businesses, legal teams, and authorized reviewers.
                </p>
              </div>
            </div>
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-6 shadow-sm flex items-start gap-3.5 sm:gap-4">
              <ShieldCheck className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#000000] mb-1.5">
                  You Own Your Documents
                </h3>
                <p className="text-[#666666] text-xs leading-relaxed">
                  You retain full ownership of every contract you upload and every memo you export.
                </p>
              </div>
            </div>
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-6 shadow-sm flex items-start gap-3.5 sm:gap-4">
              <Trash2 className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#000000] mb-1.5">
                  Delete Anytime
                </h3>
                <p className="text-[#666666] text-xs leading-relaxed">
                  Remove any file from your workspace at any time to permanently erase it and its
                  review history.
                </p>
              </div>
            </div>
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-6 shadow-sm flex items-start gap-3.5 sm:gap-4">
              <FileText className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#000000] mb-1.5">
                  Responsible Use
                </h3>
                <p className="text-[#666666] text-xs leading-relaxed">
                  Reverse engineering, automated scraping, or unauthorized reselling of the
                  platform is prohibited.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-8 md:p-12 shadow-sm text-[#333333] break-words">
            <p className="text-xs sm:text-sm leading-relaxed mb-8 sm:mb-10">
              Welcome to AMALDA Legal. These Terms of Service (&quot;Terms&quot;) govern your
              access to and use of our contract review workspace and related services (the
              &quot;Service&quot;). By accessing or using the Service, you agree to these Terms.
            </p>

            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
              1. Account Security
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed mb-7 sm:mb-8">
              You are responsible for safeguarding your account credentials and for all activity
              conducted under your workspace. Please notify us promptly if you suspect unauthorized
              access to your account.
            </p>

            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
              2. Acceptable Use
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed mb-4">
              You are granted a limited, non-exclusive, non-transferable right to use the Service
              for your internal business or legal review needs. You agree not to:
            </p>
            <ul className="list-disc pl-5 text-xs sm:text-sm leading-relaxed mb-7 sm:mb-8 space-y-2 text-[#666666]">
              <li>Reverse engineer, copy, or attempt to extract the platform&apos;s source code.</li>
              <li>Upload documents you do not have the legal right or permission to review.</li>
              <li>Run unauthorized automated scraping or abuse platform rate limits.</li>
              <li>Resell or sublicense the Service without written authorization.</li>
            </ul>

            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
              3. Ownership &amp; Intellectual Property
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed mb-7 sm:mb-8">
              <strong>Your Content:</strong> You retain all rights, title, and interest in the
              documents you upload and the reports you export.
              <br />
              <br />
              <strong>Our Platform:</strong> AMALDA Legal retains all rights to the software,
              interface design, and underlying review workflows.
            </p>

            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
              4. Disclaimers &amp; Limitation of Liability
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed mb-7 sm:mb-8">
              THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT
              WARRANTIES OF ANY KIND. AMALDA Legal is a software review tool and does not provide
              legal advice. To the maximum extent permitted by law, AMALDA Legal is not liable for
              indirect, incidental, special, consequential, or punitive damages arising from your
              use of the Service.
            </p>

            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
              5. Termination
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed">
              You may stop using the Service or request account deletion at any time. We may
              suspend or terminate access if these Terms are violated. Upon account deletion, your
              stored documents and review history are permanently removed.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
