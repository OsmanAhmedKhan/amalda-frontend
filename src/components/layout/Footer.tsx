"use client";

import { Scale } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();

  const getLinkStyle = (path: string) => {
    const isActive = pathname === path;
    return `text-xs sm:text-[11px] py-0.5 transition-colors w-fit ${
      isActive
        ? "text-[#000000] border-b border-[#000000] pb-0.5"
        : "text-[#666666] hover:text-[#000000]"
    }`;
  };

  return (
    <footer className="w-full border-t border-[#D1D1D6] bg-[#F4F4F6] pt-10 md:pt-12 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 flex flex-col lg:flex-row justify-between items-start gap-10 lg:gap-12">
        {/* Brand & System Status */}
        <div className="flex flex-col items-start max-w-sm">
          <Link
            href="/"
            prefetch={false}
            className="flex items-center gap-2 mb-5 cursor-pointer hover:opacity-80 transition-opacity"
          >
            <div className="h-6 w-6 bg-[#000000] flex items-center justify-center shrink-0">
              <Scale className="h-3 w-3 text-[#F4F4F6]" strokeWidth={2} />
            </div>
            <span className="font-bold text-sm tracking-tight text-[#000000]">
              AMALDA LEGAL
            </span>
          </Link>
          <p className="text-[#666666] text-xs sm:text-[11px] leading-relaxed mb-5">
            Enterprise-grade contract review engine. Automate risk detection without sacrificing data privacy.
          </p>

          <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 bg-[#0070F3] animate-pulse" />
            <span className="text-[9px] font-bold uppercase tracking-widest text-[#666666]">
              All Systems Operational
            </span>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 w-full lg:w-auto border-t lg:border-t-0 border-[#D1D1D6] pt-8 lg:pt-0 gap-y-8">
          <div className="flex flex-col gap-3 pr-4 sm:pr-10 lg:pr-14">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#000000] mb-1">
              Platform
            </span>
            <Link href="/how-it-works" prefetch={false} className={getLinkStyle("/how-it-works")}>
              How it Works
            </Link>
            <Link href="/capabilities" prefetch={false} className={getLinkStyle("/capabilities")}>
              Capabilities
            </Link>
            <Link href="/security" prefetch={false} className={getLinkStyle("/security")}>
              Security
            </Link>
          </div>

          <div className="flex flex-col gap-3 pl-4 sm:px-10 lg:px-14 border-l border-[#D1D1D6]">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#000000] mb-1">
              Company
            </span>
            <Link href="/about" prefetch={false} className={getLinkStyle("/about")}>
              About Us
            </Link>
            <Link href="/contact" prefetch={false} className={getLinkStyle("/contact")}>
              Contact
            </Link>
            <Link href="/partners" prefetch={false} className={getLinkStyle("/partners")}>
              Partners
            </Link>
          </div>

          <div className="col-span-2 sm:col-span-1 flex flex-col gap-3 pt-6 sm:pt-0 border-t sm:border-t-0 sm:border-l border-[#D1D1D6] sm:pl-10 lg:pl-14">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#000000] mb-1">
              Legal
            </span>
            <Link href="/terms" prefetch={false} className={getLinkStyle("/terms")}>
              Terms of Service
            </Link>
            <Link href="/privacy" prefetch={false} className={getLinkStyle("/privacy")}>
              Privacy Policy
            </Link>
            <Link href="/disclaimer" prefetch={false} className={getLinkStyle("/disclaimer")}>
              Disclaimer
            </Link>
          </div>
        </div>
      </div>

      <div className="w-full border-b border-[#D1D1D6] mt-10 md:mt-12 mb-6" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 flex items-center justify-center text-center">
        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-[#999999] leading-relaxed [text-wrap:balance]">
          © {new Date().getFullYear()} Adaptive Multi-Agent Legal Document Analysis
        </span>
      </div>
    </footer>
  );
}
