"use client";

import { useState } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  getPaginatedDocumentsAction,
  loadSampleNdaAction,
  type PaginatedDocumentsResponse,
} from "@/app/actions/engine-actions";
import Pagination from "@/components/Pagination";
import { Skeleton } from "@/components/Skeleton";
import {
  ArrowRight,
  ArrowUpRight,
  Upload,
  ShieldAlert,
  FileText,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";

type DocFilter = "ALL" | "COMPLETED" | "ACTIVE" | "FAILED";

const UTC_DATE_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

function formatUploadDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return UTC_DATE_FMT.format(d);
}

function getFileExtension(name: string): string {
  const parts = name.split(".");
  if (parts.length < 2) return "FILE";
  const ext = parts[parts.length - 1].toUpperCase();
  return ext.length <= 5 ? ext : "FILE";
}

function isDocProcessing(status: string): boolean {
  return status === "PROCESSING" || status === "QUEUED" || status === "PENDING";
}

function StatusIndicator({ status }: { status: string }) {
  if (status === "COMPLETED") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#000000] whitespace-nowrap">
        <span className="h-1.5 w-1.5 bg-[#008800] shrink-0" />
        Ready
      </span>
    );
  }
  if (isDocProcessing(status)) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#000000] whitespace-nowrap">
        <span className="h-1.5 w-1.5 bg-[#0070F3] animate-pulse shrink-0" />
        Processing
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#CC0000] whitespace-nowrap">
      <span className="h-1.5 w-1.5 bg-[#CC0000] shrink-0" />
      Failed
    </span>
  );
}

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<DocFilter>("ALL");
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(5);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [sampleNotice, setSampleNotice] = useState<{
    type: "success" | "error";
    text: string;
    filename?: string;
    slug?: string;
  } | null>(null);

  const { data, isLoading, isFetching } = useQuery<PaginatedDocumentsResponse>({
    queryKey: ["documents-paginated", { scope: "dashboard", page, pageSize, status: filter }],
    queryFn: () =>
      getPaginatedDocumentsAction({
        page,
        pageSize,
        status: filter,
      }),
    placeholderData: keepPreviousData,
    refetchInterval: (q) => {
      const current = q.state.data;
      if (!current) return false;
      return current.counts.processing > 0 ? 3000 : false;
    },
  });

  const failedCount = data?.counts.failed ?? 0;
  const { data: failedData } = useQuery<PaginatedDocumentsResponse>({
    queryKey: ["documents-paginated", { scope: "dashboard-failed", page: 1, pageSize: 3, status: "FAILED" }],
    queryFn: () =>
      getPaginatedDocumentsAction({
        page: 1,
        pageSize: 3,
        status: "FAILED",
      }),
    enabled: failedCount > 0,
  });

  const filteredDocs = data?.documents ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.total_pages ?? 1;
  const currentPage = data?.page ?? Math.min(page, totalPages);
  const counts = data?.counts ?? { all: 0, completed: 0, processing: 0, failed: 0 };

  const readyRate = counts.all > 0 ? Math.round((counts.completed / counts.all) * 100) : 0;
  const readyPct = counts.all > 0 ? (counts.completed / counts.all) * 100 : 0;
  const processingPct = counts.all > 0 ? (counts.processing / counts.all) * 100 : 0;
  const failedPct = counts.all > 0 ? (counts.failed / counts.all) * 100 : 0;
  const failedList = failedData?.documents ?? [];

  const handleLoadSampleNda = async () => {
    if (isLoadingSample) return;
    setIsLoadingSample(true);
    setSampleNotice(null);

    try {
      const { filename, slug } = await loadSampleNdaAction();
      setFilter("ALL");
      setPage(1);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["documents"] }),
        queryClient.invalidateQueries({ queryKey: ["documents-paginated"] }),
      ]);
      setSampleNotice({
        type: "success",
        text: "Sample Mutual NDA uploaded and indexing now. It will be ready to audit in a few seconds.",
        filename,
        slug,
      });
    } catch (err) {
      setSampleNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Could not load the sample NDA.",
      });
    } finally {
      setIsLoadingSample(false);
    }
  };

  const handleFilterChange = (nextFilter: DocFilter) => {
    setFilter(nextFilter);
    setPage(1);
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
  };

  const filterTabs: { id: DocFilter; label: string; count: number }[] = [
    { id: "ALL", label: "All", count: counts.all },
    { id: "COMPLETED", label: "Ready", count: counts.completed },
    { id: "ACTIVE", label: "Processing", count: counts.processing },
    { id: "FAILED", label: "Failed", count: counts.failed },
  ];

  return (
    <div className="p-3 min-[380px]:p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto w-full min-w-0 flex-1 flex flex-col gap-4 sm:gap-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3.5 sm:gap-4 pb-4 sm:pb-5 border-b border-[#D1D1D6]">
        <div className="min-w-0">
          <h1 className="text-xl min-[380px]:text-2xl sm:text-[28px] font-semibold text-[#000000] tracking-tight leading-tight mb-1 sm:mb-1.5">
            Overview
          </h1>
          <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
            Manage your uploaded contracts and run risk reviews.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-2.5 w-full md:w-auto">
          <Link prefetch={false}
            href="/analyze"
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 bg-[#FFFFFF] border border-[#D1D1D6] hover:border-[#000000] active:bg-[#F4F4F6] text-[#000000] text-[9px] min-[380px]:text-[10px] font-bold uppercase tracking-widest transition-colors whitespace-nowrap"
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Risk Analysis</span>
          </Link>
          <Link prefetch={false}
            href="/upload"
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 bg-[#000000] hover:bg-[#262626] active:bg-[#333333] text-[#FFFFFF] text-[9px] min-[380px]:text-[10px] font-bold uppercase tracking-widest transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 shrink-0" />
            <span>Upload Document</span>
          </Link>
        </div>
      </div>

      {/* SAMPLE NDA FEEDBACK BANNER */}
      {sampleNotice && (
        <div
          className={`p-3.5 sm:p-4 border flex items-start justify-between gap-3 ${
            sampleNotice.type === "success"
              ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]"
              : "bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]"
          }`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            {sampleNotice.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <div className="text-xs font-medium leading-relaxed">
              <span>{sampleNotice.text}</span>
              {sampleNotice.filename && (
                <Link prefetch={false}
                  href={
                    sampleNotice.slug
                      ? `/analyze/${sampleNotice.slug}`
                      : `/analyze?doc=${encodeURIComponent(sampleNotice.filename)}`
                  }
                  className="ml-2 font-bold underline underline-offset-4 hover:opacity-80"
                >
                  Open in Risk Analysis →
                </Link>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSampleNotice(null)}
            aria-label="Dismiss notice"
            className="p-0.5 opacity-60 hover:opacity-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* DYNAMIC 1 -> 2 -> 4 COLUMN SUMMARY STRIP */}
      <section className="bg-[#FFFFFF] border border-[#D1D1D6] overflow-hidden">
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 divide-y min-[360px]:divide-y-0 border-[#D1D1D6]">
          <div className="p-3.5 min-[380px]:p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4 min-w-0 min-[360px]:border-r border-[#D1D1D6]">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span className="text-[9px] min-[380px]:text-[10px] font-bold uppercase tracking-widest text-[#666666] truncate">
                Total Documents
              </span>
              <FileText className="w-3.5 h-3.5 text-[#999999] shrink-0" />
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
              <span className="text-2xl min-[380px]:text-3xl sm:text-4xl font-semibold text-[#000000] tracking-tight tabular-nums">
                {counts.all}
              </span>
              <span className="text-[10px] min-[380px]:text-[11px] text-[#666666]">Uploaded</span>
            </div>
          </div>

          <div className="p-3.5 min-[380px]:p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4 min-w-0 lg:border-r border-[#D1D1D6]">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span className="text-[9px] min-[380px]:text-[10px] font-bold uppercase tracking-widest text-[#666666] truncate">
                Ready to Review
              </span>
              <CheckCircle2 className="w-3.5 h-3.5 text-[#008800] shrink-0" />
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
              <span className="text-2xl min-[380px]:text-3xl sm:text-4xl font-semibold text-[#000000] tracking-tight tabular-nums">
                {counts.completed}
              </span>
              <span className="text-[10px] min-[380px]:text-[11px] text-[#666666] tabular-nums">
                {counts.all > 0 ? `${readyRate}% ready` : "None yet"}
              </span>
            </div>
          </div>

          <div className="p-3.5 min-[380px]:p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4 min-w-0 min-[360px]:border-t min-[360px]:border-r lg:border-t-0 border-[#D1D1D6]">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span className="text-[9px] min-[380px]:text-[10px] font-bold uppercase tracking-widest text-[#666666] truncate">
                Processing
              </span>
              {counts.processing > 0 ? (
                <Clock className="w-3.5 h-3.5 text-[#0070F3] animate-spin shrink-0" />
              ) : (
                <Clock className="w-3.5 h-3.5 text-[#999999] shrink-0" />
              )}
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
              <span className="text-2xl min-[380px]:text-3xl sm:text-4xl font-semibold text-[#000000] tracking-tight tabular-nums">
                {counts.processing}
              </span>
              <span className="text-[10px] min-[380px]:text-[11px] text-[#666666]">
                {counts.processing > 0 ? "In progress" : "None active"}
              </span>
            </div>
          </div>

          <div className="p-3.5 min-[380px]:p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4 min-w-0 min-[360px]:border-t lg:border-t-0 border-[#D1D1D6]">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span className="text-[9px] min-[380px]:text-[10px] font-bold uppercase tracking-widest text-[#666666] truncate">
                Needs Attention
              </span>
              {counts.failed > 0 && (
                <AlertTriangle className="w-3.5 h-3.5 text-[#CC0000] shrink-0" />
              )}
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
              <span
                className={`text-2xl min-[380px]:text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums ${
                  counts.failed > 0 ? "text-[#CC0000]" : "text-[#000000]"
                }`}
              >
                {counts.failed}
              </span>
              <span className="text-[10px] min-[380px]:text-[11px] text-[#666666]">
                {counts.failed > 0 ? "Failed uploads" : "All good"}
              </span>
            </div>
          </div>
        </div>

        {/* Status Progress Bar */}
        <div className="border-t border-[#D1D1D6] bg-[#FAFAFA] px-3.5 min-[380px]:px-4 sm:px-6 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div className="flex flex-col min-[420px]:flex-row min-[420px]:items-center gap-1.5 min-[420px]:gap-3 flex-1 min-w-0">
            <span className="text-[9px] min-[380px]:text-[10px] font-bold uppercase tracking-widest text-[#666666] shrink-0">
              Document Status
            </span>
            <div className="w-full md:max-w-md h-1.5 bg-[#E5E5EA] flex overflow-hidden">
              {readyPct > 0 && (
                <div
                  className="h-full bg-[#000000] transition-all duration-500"
                  style={{ width: `${readyPct}%` }}
                />
              )}
              {processingPct > 0 && (
                <div
                  className="h-full bg-[#0070F3] transition-all duration-500"
                  style={{ width: `${processingPct}%` }}
                />
              )}
              {failedPct > 0 && (
                <div
                  className="h-full bg-[#CC0000] transition-all duration-500"
                  style={{ width: `${failedPct}%` }}
                />
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-[#666666]">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-1.5 w-1.5 bg-[#000000] shrink-0" />
              Ready ({counts.completed})
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-1.5 w-1.5 bg-[#0070F3] shrink-0" />
              Processing ({counts.processing})
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-1.5 w-1.5 bg-[#CC0000] shrink-0" />
              Failed ({counts.failed})
            </span>
          </div>
        </div>
      </section>

      {/* MAIN 12-COLUMN GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* LEFT (8 COLS): RECENT DOCUMENTS */}
        <section className="xl:col-span-8 bg-[#FFFFFF] border border-[#D1D1D6] flex flex-col min-w-0 overflow-hidden">
          <div className="px-3.5 min-[380px]:px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#D1D1D6] flex flex-col gap-3 bg-[#FAFAFA]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-[10px] min-[380px]:text-[11px] font-bold uppercase tracking-widest text-[#000000] truncate">
                  Recent Documents
                </h2>
                <span className="text-[10px] font-semibold text-[#666666] bg-[#FFFFFF] border border-[#D1D1D6] px-1.5 py-0.5 tabular-nums shrink-0">
                  {total}
                </span>
              </div>

              <Link prefetch={false}
                href="/documents"
                className="text-[10px] font-bold uppercase tracking-widest text-[#000000] hover:opacity-65 transition-opacity inline-flex items-center gap-1 shrink-0 py-1"
              >
                View All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="grid grid-cols-4 sm:inline-flex sm:self-start border border-[#D1D1D6] bg-[#FFFFFF] divide-x divide-[#D1D1D6] w-full sm:w-auto">
              {filterTabs.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleFilterChange(tab.id)}
                    className={`min-h-[34px] px-1.5 sm:px-3 py-1.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider transition-colors tabular-nums truncate cursor-pointer ${
                      active
                        ? "bg-[#000000] text-[#FFFFFF]"
                        : "text-[#666666] hover:text-[#000000] hover:bg-[#F4F4F6]"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className={`ml-1 ${active ? "text-[#A3A3A3]" : "text-[#999999]"}`}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile & Small Tablet Cards (< md) */}
          <div className="md:hidden">
            {isLoading ? (
              <div className="divide-y divide-[#EBEBEF]">
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx} className="p-4 flex flex-col gap-3">
                    <div className="flex items-center gap-2.5">
                      <Skeleton className="h-6 w-10 shrink-0" />
                      <div className="space-y-1.5 flex-1">
                        <Skeleton className="h-3.5 w-44" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2.5 border-t border-[#F4F4F6]">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-7 w-20" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredDocs.length === 0 ? (
              <div className="p-6 sm:p-8 text-center">
                <FileText className="w-6 h-6 text-[#C7C7CC] mx-auto mb-2" />
                <p className="text-xs font-bold text-[#000000]">No documents found</p>
                <p className="text-[11px] text-[#666666] mt-1 mb-4">
                  Upload your own contract or try a sample NDA to experience a full audit.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                  <Link prefetch={false}
                    href="/upload"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#000000] text-[#FFFFFF] text-[10px] font-bold uppercase tracking-widest"
                  >
                    <Upload className="w-3.5 h-3.5" /> Upload Document
                  </Link>
                  <button
                    type="button"
                    onClick={handleLoadSampleNda}
                    disabled={isLoadingSample}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#FFFFFF] border border-[#D1D1D6] hover:border-[#000000] text-[#000000] text-[10px] font-bold uppercase tracking-widest disabled:opacity-50 cursor-pointer"
                  >
                    {isLoadingSample ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>{isLoadingSample ? "Loading..." : "Load Sample NDA"}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px sm:bg-[#EBEBEF]">
                {filteredDocs.map((doc, i) => {
                  const name = doc.filename || doc.id || "Untitled Document";
                  const ext = getFileExtension(name);
                  const analyzeHref = doc.slug
                    ? `/analyze/${doc.slug}`
                    : `/analyze?doc=${encodeURIComponent(name)}`;

                  return (
                    <div
                      key={`${name}-${i}`}
                      className="p-3.5 min-[380px]:p-4 bg-[#FFFFFF] flex flex-col justify-between gap-3 min-w-0"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="px-1.5 py-1 bg-[#F4F4F6] border border-[#D1D1D6] text-[9px] font-bold text-[#000000] shrink-0">
                          {ext}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[#000000] truncate" title={name}>
                            {name}
                          </p>
                          <p className="text-[11px] text-[#666666] mt-0.5">
                            Uploaded {formatUploadDate(doc.created_at)}
                          </p>
                        </div>
                      </div>

                      {doc.status === "FAILED" && doc.error && (
                        <p className="text-[11px] text-[#CC0000] bg-[#FFF4F4] border border-[#FFCCCC] px-2.5 py-1.5 line-clamp-2 break-words">
                          {doc.error}
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#F4F4F6]">
                        <StatusIndicator status={doc.status} />
                        {doc.status === "COMPLETED" ? (
                          <Link prefetch={false}
                            href={analyzeHref}
                            className="min-h-[34px] inline-flex items-center justify-center gap-1 px-3 py-1.5 bg-[#000000] text-[#FFFFFF] text-[9px] font-bold uppercase tracking-widest hover:bg-[#333333] active:bg-[#262626] transition-colors shrink-0"
                          >
                            Analyze <ArrowUpRight className="w-3 h-3" />
                          </Link>
                        ) : (
                          <Link prefetch={false}
                            href="/documents"
                            className="min-h-[34px] inline-flex items-center gap-1 px-2 py-1.5 text-[9px] font-bold uppercase tracking-widest text-[#666666] hover:text-[#000000] transition-colors shrink-0"
                          >
                            View <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Desktop & Landscape Tablet Table (>= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EBEBEF] bg-[#FFFFFF]">
                  <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-[#666666]">
                    Document
                  </th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-[#666666]">
                    Uploaded
                  </th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-[#666666]">
                    Status
                  </th>
                  <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-[#666666] text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBEBEF]">
                {isLoading ? (
                  [0, 1, 2, 3].map((idx) => (
                    <tr key={idx}>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-6 w-10 shrink-0" />
                          <Skeleton className="h-4 w-56" />
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Skeleton className="h-3.5 w-20" />
                      </td>
                      <td className="px-4 py-3.5">
                        <Skeleton className="h-4 w-16" />
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <Skeleton className="h-7 w-20 ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : filteredDocs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center">
                      <FileText className="w-7 h-7 text-[#C7C7CC] mx-auto mb-2.5" />
                      <p className="text-xs font-bold text-[#000000]">No documents here yet</p>
                      <p className="text-xs text-[#666666] mt-1 mb-5">
                        Upload a contract or load our sample NDA to run a multi-agent risk audit immediately.
                      </p>
                      <div className="inline-flex items-center gap-2.5">
                        <Link prefetch={false}
                          href="/upload"
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#000000] text-[#FFFFFF] text-[10px] font-bold uppercase tracking-widest hover:bg-[#262626] transition-colors"
                        >
                          <Upload className="w-3.5 h-3.5" /> Upload Document
                        </Link>
                        <button
                          type="button"
                          onClick={handleLoadSampleNda}
                          disabled={isLoadingSample}
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FFFFFF] border border-[#D1D1D6] hover:border-[#000000] text-[#000000] text-[10px] font-bold uppercase tracking-widest transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {isLoadingSample ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                          <span>{isLoadingSample ? "Loading..." : "Load Sample NDA"}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredDocs.map((doc, i) => {
                    const name = doc.filename || doc.id || "Untitled Document";
                    const ext = getFileExtension(name);
                    const analyzeHref = doc.slug
                      ? `/analyze/${doc.slug}`
                      : `/analyze?doc=${encodeURIComponent(name)}`;

                    return (
                      <tr
                        key={`${name}-${i}`}
                        className="hover:bg-[#FAFAFA] transition-colors group"
                      >
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-10 text-center py-1 bg-[#F4F4F6] border border-[#D1D1D6] text-[9px] font-bold text-[#000000] shrink-0">
                              {ext}
                            </span>
                            <div className="min-w-0">
                              <p
                                className="text-xs font-semibold text-[#000000] truncate max-w-[200px] lg:max-w-[340px] xl:max-w-[420px]"
                                title={name}
                              >
                                {name}
                              </p>
                              {doc.status === "FAILED" && doc.error && (
                                <p className="text-[11px] text-[#CC0000] truncate max-w-[340px] mt-0.5">
                                  {doc.error}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="text-xs text-[#666666]">
                            {formatUploadDate(doc.created_at)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <StatusIndicator status={doc.status} />
                        </td>
                        <td className="px-6 py-3.5 text-right whitespace-nowrap">
                          {doc.status === "COMPLETED" ? (
                            <Link prefetch={false}
                              href={analyzeHref}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D1D1D6] bg-[#FFFFFF] text-[#000000] group-hover:bg-[#000000] group-hover:text-[#FFFFFF] group-hover:border-[#000000] text-[10px] font-bold uppercase tracking-widest transition-colors"
                            >
                              Analyze <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          ) : (
                            <Link prefetch={false}
                              href="/documents"
                              className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#666666] hover:text-[#000000] transition-colors"
                            >
                              View <ArrowRight className="w-3 h-3" />
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={currentPage}
            pageSize={pageSize}
            total={total}
            totalPages={totalPages}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
            pageSizeOptions={[5, 10, 20]}
            isFetching={isFetching}
          />
        </section>

        {/* RIGHT (4 COLS): QUICK ACTIONS & ALERTS */}
        <aside className="xl:col-span-4 flex flex-col gap-4 sm:gap-6 min-w-0">
          <div className="bg-[#FFFFFF] border border-[#D1D1D6] overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-[#D1D1D6] bg-[#FAFAFA]">
              <h2 className="text-[10px] min-[380px]:text-[11px] font-bold uppercase tracking-widest text-[#000000]">
                Quick Actions
              </h2>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex flex-col divide-y divide-[#EBEBEF] border border-[#D1D1D6]">
                <Link prefetch={false}
                  href="/analyze"
                  className="min-h-[44px] px-3.5 py-3 flex items-center justify-between gap-2 bg-[#FFFFFF] hover:bg-[#000000] hover:text-[#FFFFFF] active:bg-[#262626] transition-colors group"
                >
                  <span className="text-xs font-semibold">Run Risk Analysis</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#666666] group-hover:text-[#FFFFFF] shrink-0" />
                </Link>
                <Link prefetch={false}
                  href="/documents"
                  className="min-h-[44px] px-3.5 py-3 flex items-center justify-between gap-2 bg-[#FFFFFF] hover:bg-[#F4F4F6] active:bg-[#EBEBEF] transition-colors"
                >
                  <span className="text-xs font-semibold text-[#000000]">
                    View All Documents
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#666666] shrink-0" />
                </Link>
                <Link prefetch={false}
                  href="/upload"
                  className="min-h-[44px] px-3.5 py-3 flex items-center justify-between gap-2 bg-[#FFFFFF] hover:bg-[#F4F4F6] active:bg-[#EBEBEF] transition-colors"
                >
                  <span className="text-xs font-semibold text-[#000000]">
                    Upload a New Document
                  </span>
                  <Upload className="w-3.5 h-3.5 text-[#666666] shrink-0" />
                </Link>
                <button
                  type="button"
                  onClick={handleLoadSampleNda}
                  disabled={isLoadingSample}
                  className="min-h-[44px] px-3.5 py-3 flex items-center justify-between gap-2 bg-[#FFFFFF] hover:bg-[#F4F4F6] active:bg-[#EBEBEF] transition-colors text-left disabled:opacity-50 cursor-pointer"
                >
                  <span className="text-xs font-semibold text-[#000000]">
                    {isLoadingSample ? "Loading Sample NDA..." : "Load Sample NDA"}
                  </span>
                  {isLoadingSample ? (
                    <Loader2 className="w-3.5 h-3.5 text-[#000000] animate-spin shrink-0" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-[#666666] shrink-0" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {failedList.length > 0 && (
            <div className="bg-[#FFFFFF] border border-[#FFCCCC] overflow-hidden">
              <div className="px-4 sm:px-5 py-3.5 border-b border-[#FFCCCC] bg-[#FFF4F4] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#CC0000] shrink-0" />
                <h2 className="text-[10px] min-[380px]:text-[11px] font-bold uppercase tracking-widest text-[#CC0000]">
                  Failed Uploads ({counts.failed})
                </h2>
              </div>
              <div className="p-3.5 sm:p-4 space-y-2.5">
                {failedList.map((doc, idx) => (
                  <div
                    key={`${doc.filename || idx}`}
                    className="bg-[#FAFAFA] border border-[#EBEBEF] p-3 min-w-0"
                  >
                    <p className="text-xs font-bold text-[#000000] truncate">
                      {doc.filename || doc.id || "Document"}
                    </p>
                    <p className="text-[11px] text-[#993333] mt-1 line-clamp-2 break-words">
                      {doc.error ||
                        "This file could not be processed. Please try uploading it again."}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
