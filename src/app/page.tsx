import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import LazyHomeSections from "@/components/home/LazyHomeSections";

export const dynamic = "force-static";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-[100dvh] overflow-x-clip selection:bg-[#C5A059] selection:text-black">
      <Header />

      <main className="flex-grow bg-[#F5F5F7] text-[#1A1A1A] w-full min-w-0">
        <HeroSection />
        <LazyHomeSections />
      </main>

      <Footer />
    </div>
  );
}
