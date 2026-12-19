import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata = createPageMetadata({
  title: "Security & Privacy — Private Isolated Contract Vault",
  description:
    "Your contracts stay strictly yours. AMALDA Legal enforces account isolation, encryption in transit and at rest, full delete control, and zero AI model training.",
  path: "/security",
});

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CTASection } from "@/components/home/CTASection";

export default function SecurityPage() {
  return (
    <div className="min-h-[100dvh] bg-[#F4F4F6] flex flex-col font-sans overflow-x-clip selection:bg-[#D1D1D6] selection:text-[#000000]">
      <Header />

      <main className="flex-1 pt-10 sm:pt-14 md:pt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 mb-12 sm:mb-16 md:mb-24 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mb-5 sm:mb-6 border border-[#D1D1D6] bg-[#EBEBEF] text-[10px] font-bold tracking-widest uppercase text-[#666666]">
            <div className="h-1.5 w-1.5 bg-[#000000]" />
            Security &amp; Privacy
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-light text-[#000000] tracking-tight mb-5 sm:mb-6 [text-wrap:balance]">
            Your contracts stay <br />
            <span className="font-extrabold">strictly yours.</span>
          </h1>
          <p className="text-[#666666] text-xs sm:text-sm md:text-lg leading-relaxed max-w-2xl">
            Every workspace in AMALDA Legal is isolated by default, encrypted in transit and at
            rest, and never used to train AI models.
          </p>
        </div>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 mb-14 sm:mb-20 md:mb-28">
          <div className="bg-[#FFFFFF] border border-[#D1D1D6] shadow-sm">
            <div className="border-b border-[#D1D1D6] p-6 sm:p-8 md:p-12">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#999999] mb-3 sm:mb-4 block">
                01 / Account Isolation
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#000000] mb-3 sm:mb-4 tracking-tight">
                Private Vault with Full Delete Control
              </h3>
              <p className="text-[#666666] text-xs sm:text-sm md:text-base leading-relaxed">
                Uploaded agreements and review threads are scoped strictly to your authenticated
                account. Whenever you delete a document, the original file, its indexed sections,
                and its review history are permanently purged.
              </p>
            </div>

            <div className="border-b border-[#D1D1D6] p-6 sm:p-8 md:p-12">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#999999] mb-3 sm:mb-4 block">
                02 / Model Privacy
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#000000] mb-3 sm:mb-4 tracking-tight">
                Never Used for AI Training
              </h3>
              <p className="text-[#666666] text-xs sm:text-sm md:text-base leading-relaxed">
                Your contracts, commercial terms, and legal strategies are strictly excluded from
                model training. Your confidential documents are processed solely to generate your
                private review.
              </p>
            </div>

            <div className="p-6 sm:p-8 md:p-12">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#999999] mb-3 sm:mb-4 block">
                03 / Encryption
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#000000] mb-3 sm:mb-4 tracking-tight">
                Protected in Transit and at Rest
              </h3>
              <p className="text-[#666666] text-xs sm:text-sm md:text-base leading-relaxed">
                All traffic between your browser and AMALDA Legal is encrypted using modern TLS,
                and stored files are protected inside private, authenticated cloud storage.
              </p>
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
