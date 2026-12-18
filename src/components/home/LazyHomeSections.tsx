"use client";

import dynamic from "next/dynamic";
import LazyMount from "@/components/LazyMount";
import { Skeleton } from "@/components/Skeleton";

function SectionPlaceholder({ height = "320px" }: { height?: string }) {
  return (
    <div
      style={{ minHeight: height }}
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col justify-center gap-4"
    >
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-4 w-96 max-w-full" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <Skeleton className="h-32 w-full border border-[#D1D1D6]" />
        <Skeleton className="h-32 w-full border border-[#D1D1D6]" />
        <Skeleton className="h-32 w-full border border-[#D1D1D6]" />
      </div>
    </div>
  );
}

const TrustSection = dynamic(
  () => import("@/components/home/TrustSection").then((m) => m.TrustSection),
  { ssr: false, loading: () => <SectionPlaceholder height="240px" /> }
);

const TelemetrySection = dynamic(
  () => import("@/components/home/TelemetrySection").then((m) => m.TelemetrySection),
  { ssr: false, loading: () => <SectionPlaceholder height="360px" /> }
);

const ArchitectureSection = dynamic(
  () => import("@/components/home/ArchitectureSection").then((m) => m.ArchitectureSection),
  { ssr: false, loading: () => <SectionPlaceholder height="420px" /> }
);

const CTASection = dynamic(
  () => import("@/components/home/CTASection").then((m) => m.CTASection),
  { ssr: false, loading: () => <SectionPlaceholder height="240px" /> }
);

export default function LazyHomeSections() {
  return (
    <>
      <LazyMount minHeight="240px" fallback={<SectionPlaceholder height="240px" />}>
        <TrustSection />
      </LazyMount>

      <LazyMount minHeight="360px" fallback={<SectionPlaceholder height="360px" />}>
        <TelemetrySection />
      </LazyMount>

      <LazyMount minHeight="420px" fallback={<SectionPlaceholder height="420px" />}>
        <ArchitectureSection />
      </LazyMount>

      <LazyMount minHeight="240px" fallback={<SectionPlaceholder height="240px" />}>
        <CTASection />
      </LazyMount>
    </>
  );
}
