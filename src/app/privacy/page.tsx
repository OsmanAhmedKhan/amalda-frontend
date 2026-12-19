import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata = createPageMetadata({
  title: "Privacy Policy",
  description: "Privacy Policy detailing how AMALDA Legal protects uploaded contracts, account isolation, and permanent deletion rights.",
  path: "/privacy",
});

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { EyeOff, Lock, Trash2, UserCheck } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-[100dvh] bg-[#F4F4F6] flex flex-col font-sans overflow-x-clip selection:bg-[#D1D1D6] selection:text-[#000000]">
      <Header />
      <main className="flex-1 pt-10 sm:pt-14 md:pt-20 pb-16 sm:pb-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mb-5 sm:mb-6 border border-[#D1D1D6] bg-[#EBEBEF] text-[10px] font-bold tracking-widest uppercase text-[#666666]">
            <div className="h-1.5 w-1.5 bg-[#000000]" />
            Data Privacy
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-light text-[#000000] tracking-tight mb-4">
            Privacy <span className="font-extrabold">Policy.</span>
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#999999]">
            Effective Date: December 13, 2026
          </p>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 mb-10 sm:mb-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-6 shadow-sm flex items-start gap-3.5 sm:gap-4">
              <Lock className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#000000] mb-1.5">
                  Private Isolated Vault
                </h3>
                <p className="text-[#666666] text-xs leading-relaxed">
                  Your uploaded documents and review history are strictly isolated to your account
                  and protected by encryption.
                </p>
              </div>
            </div>
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-6 shadow-sm flex items-start gap-3.5 sm:gap-4">
              <EyeOff className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#000000] mb-1.5">
                  No Model Training
                </h3>
                <p className="text-[#666666] text-xs leading-relaxed">
                  Your contracts and review notes are never used to train our models or any
                  third-party AI models.
                </p>
              </div>
            </div>
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-6 shadow-sm flex items-start gap-3.5 sm:gap-4">
              <Trash2 className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#000000] mb-1.5">
                  Full Delete Control
                </h3>
                <p className="text-[#666666] text-xs leading-relaxed">
                  Delete any document at any time to permanently remove the file, its indexed text,
                  and its associated review history.
                </p>
              </div>
            </div>
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-6 shadow-sm flex items-start gap-3.5 sm:gap-4">
              <UserCheck className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#000000] mb-1.5">
                  Minimal Collection
                </h3>
                <p className="text-[#666666] text-xs leading-relaxed">
                  We only collect the account and workspace details needed to deliver and secure
                  your contract review experience.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 sm:p-8 md:p-12 shadow-sm text-[#333333] break-words">
            <p className="text-xs sm:text-sm font-bold leading-relaxed mb-8 sm:mb-10 text-[#000000]">
              Your contracts belong to you. This policy explains how AMALDA Legal handles your
              uploaded documents, account details, and privacy controls.
            </p>

            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
              1. Uploaded Documents &amp; Review History
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed mb-7 sm:mb-8">
              When you upload a contract to AMALDA Legal, it is stored in a private, encrypted
              workspace vault scoped exclusively to your account so you can revisit your documents,
              view citations, and continue previous reviews.
              <br />
              <br />
              <strong>You remain in full control.</strong> Deleting a document from your workspace
              permanently removes the original file, its indexed sections, and its saved review
              history.
            </p>

            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
              2. Information We Collect
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed mb-4">
              To operate and personalize your workspace, we collect:
            </p>
            <ul className="list-disc pl-5 text-xs sm:text-sm leading-relaxed mb-7 sm:mb-8 space-y-2 text-[#666666]">
              <li>
                <strong>Account &amp; Profile Details:</strong> Name, email address, and optional
                workspace preferences such as role, organization, and default governing law.
              </li>
              <li>
                <strong>Workspace Content:</strong> The contracts you choose to upload and the
                review notes generated for your account.
              </li>
              <li>
                <strong>Operational Diagnostics:</strong> Basic reliability and performance metrics
                used solely to keep the service fast and secure.
              </li>
            </ul>

            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
              3. AI Processing &amp; Subprocessors
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed mb-7 sm:mb-8">
              AMALDA Legal uses specialized language models via secure APIs to analyze contract
              clauses and draft suggested revisions. Your documents are transmitted over encrypted
              connections and are never used to train or fine-tune external models.
            </p>

            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#000000] mb-3 sm:mb-4 border-b border-[#EBEBEF] pb-2">
              4. Your Privacy Rights
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed">
              You may access, update, or permanently delete your documents and account information
              at any time. For compliance or account deletion inquiries, contact{" "}
              <strong className="break-all">gdtotremux@gmail.com</strong>.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
