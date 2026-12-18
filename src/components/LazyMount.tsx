"use client";

import { useEffect, useRef, useState } from "react";
import { useNetworkProfile } from "@/hooks/useNetworkProfile";
import { Skeleton } from "@/components/Skeleton";

interface LazyMountProps {
  children: React.ReactNode;
  minHeight?: string;
  fallback?: React.ReactNode;
  className?: string;
}

export default function LazyMount({
  children,
  minHeight = "280px",
  fallback,
  className = "",
}: LazyMountProps) {
  const { observerRootMargin } = useNetworkProfile();
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isVisible) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: observerRootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible, observerRootMargin]);

  return (
    <div
      ref={containerRef}
      style={!isVisible ? { minHeight } : undefined}
      className={`w-full min-w-0 ${className}`}
    >
      {isVisible ? (
        children
      ) : (
        fallback || (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-4">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-full max-w-2xl" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              <Skeleton className="h-36 w-full border border-[#D1D1D6]" />
              <Skeleton className="h-36 w-full border border-[#D1D1D6]" />
              <Skeleton className="h-36 w-full border border-[#D1D1D6]" />
            </div>
          </div>
        )
      )}
    </div>
  );
}
