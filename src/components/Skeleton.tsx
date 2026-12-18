import type { HTMLAttributes } from "react";

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export function Skeleton({ className = "", ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer ${className}`}
      {...props}
    />
  );
}

/**
 * Mirrors /dashboard (Overview) layout
 */
export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading overview"
      className="p-3 min-[380px]:p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto w-full min-w-0 flex-1 flex flex-col gap-4 sm:gap-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3.5 sm:gap-4 pb-4 sm:pb-5 border-b border-[#D1D1D6]">
        <div className="space-y-2">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-2.5 w-full md:w-auto">
          <Skeleton className="h-10 sm:w-32" />
          <Skeleton className="h-10 sm:w-36" />
        </div>
      </div>

      {/* 4-Column Summary Strip */}
      <div className="bg-[#FFFFFF] border border-[#D1D1D6] overflow-hidden">
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 divide-y min-[360px]:divide-y-0 border-[#D1D1D6]">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-4 sm:p-6 flex flex-col justify-between gap-4 border-[#D1D1D6] min-[360px]:border-r last:border-r-0"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3.5 w-3.5" />
              </div>
              <div className="flex items-baseline justify-between">
                <Skeleton className="h-9 w-12" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-[#D1D1D6] bg-[#FAFAFA] px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Skeleton className="h-2 w-full max-w-md" />
          <Skeleton className="h-3 w-40 hidden sm:block" />
        </div>
      </div>

      {/* Main 12-Column Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-start">
        <div className="xl:col-span-8 bg-[#FFFFFF] border border-[#D1D1D6]">
          <div className="px-4 sm:px-6 py-4 border-b border-[#D1D1D6] bg-[#FAFAFA] space-y-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-16" />
            </div>
            <div className="flex gap-1.5">
              {[0, 1, 2, 3].map((t) => (
                <Skeleton key={t} className="h-8 w-20" />
              ))}
            </div>
          </div>
          <div className="divide-y divide-[#EBEBEF]">
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Skeleton className="h-7 w-10 shrink-0" />
                  <Skeleton className="h-4 w-48 max-w-full" />
                </div>
                <Skeleton className="h-3.5 w-20 hidden md:block" />
                <Skeleton className="h-4 w-16 hidden sm:block" />
                <Skeleton className="h-7 w-20 shrink-0" />
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-4 bg-[#FFFFFF] border border-[#D1D1D6]">
          <div className="px-5 py-3.5 border-b border-[#D1D1D6] bg-[#FAFAFA]">
            <Skeleton className="h-3.5 w-28" />
          </div>
          <div className="p-5 space-y-2.5">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-11 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Mirrors /documents (Repository) layout
 */
export function DocumentsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading document repository"
      className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto w-full min-w-0 flex-1"
    >
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-10 w-full sm:w-40" />
      </div>

      <div className="mb-5 flex flex-wrap gap-1.5">
        {[0, 1, 2, 3].map((t) => (
          <Skeleton key={t} className="h-8 w-24" />
        ))}
      </div>

      <div className="bg-[#FFFFFF] border border-[#D1D1D6] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#D1D1D6] bg-[#FAFAFA] flex items-center justify-between">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-20 hidden sm:block" />
          <Skeleton className="h-3 w-16" />
        </div>
        <div className="divide-y divide-[#EBEBEF]">
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Skeleton className="h-8 w-8 shrink-0" />
                <Skeleton className="h-4 w-56 max-w-full" />
              </div>
              <Skeleton className="h-6 w-20 shrink-0" />
              <div className="flex items-center gap-2 shrink-0">
                <Skeleton className="h-7 w-20" />
                <Skeleton className="h-7 w-7" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Mirrors /analyze and /analyze/[slug] split workspace
 */
export function AnalyzeSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading analysis workspace"
      className="h-[calc(100dvh-64px)] w-full p-2 sm:p-4 flex flex-col gap-2 sm:gap-3 bg-[#F4F4F6] overflow-hidden"
    >
      {/* Mobile switcher skeleton */}
      <div className="lg:hidden flex flex-col gap-2 shrink-0">
        <div className="grid grid-cols-2 gap-px bg-[#D1D1D6] border border-[#D1D1D6]">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
        <Skeleton className="h-10 w-full border border-[#D1D1D6]" />
      </div>

      {/* Split panes */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-3 sm:gap-4 overflow-hidden">
        {/* Left: Document Viewer Pane */}
        <div className="hidden lg:flex w-1/2 h-full flex-col bg-[#FFFFFF] border border-[#D1D1D6] overflow-hidden">
          <div className="p-3 border-b border-[#EBEBEF] flex items-center justify-between gap-3">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-8 w-64" />
          </div>
          <div className="flex-1 bg-[#EBEBEF] p-8 flex items-center justify-center">
            <div className="w-full max-w-md h-full max-h-[540px] bg-[#FFFFFF] border border-[#D1D1D6] p-8 flex flex-col gap-4">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-11/12" />
              <Skeleton className="h-3 w-5/6" />
              <div className="pt-4 space-y-2.5">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
              </div>
              <div className="pt-4 space-y-2.5">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Multi-Agent Audit Pane */}
        <div className="flex w-full lg:w-1/2 h-full flex-col bg-[#FFFFFF] border border-[#D1D1D6] overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-[#EBEBEF] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-7 w-7" />
              <div className="space-y-1.5">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-2.5 w-36 hidden sm:block" />
              </div>
            </div>
            <Skeleton className="h-7 w-20" />
          </div>

          <div className="flex-1 p-4 sm:p-6 bg-[#F4F4F6]/50 space-y-5 overflow-hidden">
            <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-5 space-y-4">
              <div className="flex gap-2">
                <Skeleton className="h-6 w-28" />
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-6 w-32" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Skeleton className="sm:col-span-2 h-28 w-full" />
                <Skeleton className="h-28 w-full" />
              </div>
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          </div>

          <div className="p-3 sm:p-4 border-t border-[#D1D1D6] bg-[#FFFFFF]">
            <Skeleton className="h-11 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Mirrors /settings layout
 */
export function SettingsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading settings"
      className="p-3 min-[380px]:p-4 sm:p-6 lg:p-8 max-w-[1280px] mx-auto w-full min-w-0 flex-1 flex flex-col gap-5 sm:gap-6"
    >
      <div className="pb-4 sm:pb-5 border-b border-[#D1D1D6] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-8 w-36" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        <div className="hidden lg:flex lg:col-span-3 flex-col gap-4">
          <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-4 flex items-center gap-3">
            <Skeleton className="h-10 w-10 shrink-0" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
          <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-2 space-y-1">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>

        <div className="lg:col-span-9 bg-[#FFFFFF] border border-[#D1D1D6]">
          <div className="px-6 py-4 border-b border-[#D1D1D6] bg-[#FAFAFA]">
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="p-6 lg:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[0, 1, 2, 3].map((f) => (
                <div key={f} className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-11 w-full" />
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-[#EBEBEF] flex justify-end">
              <Skeleton className="h-11 w-full sm:w-36" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Mirrors /upload layout
 */
export function UploadSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading upload workspace"
      className="p-4 sm:p-6 lg:p-10 max-w-4xl mx-auto w-full min-w-0 flex-1 flex flex-col"
    >
      <div className="mb-6 sm:mb-8 space-y-2.5">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>

      <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-4 sm:p-10">
        <div className="border-2 border-dashed border-[#D1D1D6] px-4 py-12 sm:p-16 flex flex-col items-center gap-4">
          <Skeleton className="h-16 w-16" />
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-3 w-64 max-w-full" />
          <Skeleton className="h-10 w-36 mt-2" />
        </div>
      </div>
    </div>
  );
}
