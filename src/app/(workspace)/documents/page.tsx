"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  getPaginatedDocumentsAction,
  deleteDocumentAction,
  type PaginatedDocumentsResponse,
} from "@/app/actions/engine-actions";
import Pagination from "@/components/Pagination";
import { DocumentsSkeleton, Skeleton } from "@/components/Skeleton";
import {
  File,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Upload,
  Search,
  Loader2,
  Trash2,
  ArrowUpRight,
  X,
} from "lucide-react";
import Link from "next/link";

type StatusFilter = "ALL" | "COMPLETED" | "PROCESSING" | "FAILED";

function StatusBadge({ status }: { status: string }) {
  if (status === "COMPLETED") {
    return (
      <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#E6F4E6] border border-[#B3E6B3]">
        <CheckCircle2 className="w-3 h-3 text-[#008800] shrink-0" />
        <span className="text-[9px] font-bold uppercase tracking-widest text-[#008800]">
          Verified
        </span>
      </div>
    );
  }
  if (status === "PROCESSING" || status === "PENDING" || status === "QUEUED") {
    return (
      <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#F4F4F6] border border-[#D1D1D6]">
        <Clock className="w-3 h-3 text-[#000000] animate-spin shrink-0" />
        <span className="text-[9px] font-bold uppercase tracking-widest text-[#000000]">
          Analyzing
        </span>
      </div>
    );
  }
  return (
    <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#FFF0F0] border border-[#FFCCCC]">
      <AlertTriangle className="w-3 h-3 text-[#CC0000] shrink-0" />
      <span className="text-[9px] font-bold uppercase tracking-widest text-[#CC0000]">
        Failed
      </span>
    </div>
  );
}

function DocumentsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const rawQuery = searchParams.get("search") || "";
  const query = rawQuery.trim();
  const analyzingDoc = searchParams.get("analyzing");

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [pageState, setPageState] = useState<{ query: string; value: number }>({
    query,
    value: 1,
  });
  const [pageSize, setPageSize] = useState<number>(10);
  const [deletingName, setDeletingName] = useState<string | null>(null);
  const hasRedirectedRef = useRef(false);

  const page = pageState.query === query ? pageState.value : 1;
  const setPage = (nextPage: number) => setPageState({ query, value: nextPage });

  const { data, isLoading, isFetching } = useQuery<PaginatedDocumentsResponse>({
    queryKey: ["documents-paginated", { page, pageSize, status: statusFilter, search: query }],
    queryFn: () =>
      getPaginatedDocumentsAction({
        page,
        pageSize,
        status: statusFilter,
        search: query,
      }),
    placeholderData: keepPreviousData,
    refetchInterval: (q) => {
      const current = q.state.data;
      if (!current) return false;
      const hasProcessing =
        current.counts.processing > 0 ||
        current.documents.some(
          (d) => d.status === "PROCESSING" || d.status === "PENDING" || d.status === "QUEUED"
        );
      return hasProcessing ? 3000 : false;
    },
  });

  const safeDocs = data?.documents ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.total_pages ?? 1;
  const currentPage = data?.page ?? Math.min(page, totalPages);
  const counts = data?.counts ?? { all: 0, completed: 0, processing: 0, failed: 0 };

  const matchedAnalyzingDoc = analyzingDoc
    ? safeDocs.find((d) => d.filename === analyzingDoc && d.status === "COMPLETED")
    : undefined;
  const isAnalyzingComplete = Boolean(matchedAnalyzingDoc);

  useEffect(() => {
    if (!isAnalyzingComplete || !analyzingDoc || hasRedirectedRef.current) return;

    hasRedirectedRef.current = true;
    const targetUrl = matchedAnalyzingDoc?.slug
      ? `/analyze/${matchedAnalyzingDoc.slug}`
      : `/analyze?doc=${encodeURIComponent(analyzingDoc)}`;

    const timer = setTimeout(() => {
      router.push(targetUrl);
    }, 800);
    return () => clearTimeout(timer);
  }, [isAnalyzingComplete, analyzingDoc, matchedAnalyzingDoc, router]);

  const handleStatusChange = (nextStatus: StatusFilter) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
  };

  const handleDelete = async (filename: string) => {
    if (deletingName) return;
    setDeletingName(filename);
    try {
      await deleteDocumentAction(filename);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["documents"] }),
        queryClient.invalidateQueries({ queryKey: ["documents-paginated"] }),
      ]);
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setDeletingName(null);
    }
  };

  if (!isLoading && query && total === 0 && statusFilter === "ALL") {
    return (
      <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto w-full flex-1 flex flex-col items-center justify-center min-h-[65dvh]">
        <div className="bg-[#FFFFFF] border border-[#D1D1D6] shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-6 sm:p-14 max-w-2xl w-full text-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#F4F4F6] flex items-center justify-center mx-auto mb-5 sm:mb-6">
            <Search className="w-8 h-8 sm:w-10 sm:h-10 text-[#999999]" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-light text-[#000000] mb-3 tracking-tight">
            No results found
          </h2>
          <p className="text-xs sm:text-sm text-[#666666] mb-8 max-w-md mx-auto break-words">
            We couldn&apos;t find any documents matching &quot;
            <span className="font-bold text-[#000000]">{rawQuery}</span>&quot;. Please check your
            spelling or upload a new file.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              prefetch={false}
              href="/documents"
              className="min-h-[44px] inline-flex items-center justify-center px-6 py-3 bg-[#F4F4F6] text-[#000000] text-[10px] font-bold uppercase tracking-widest hover:bg-[#EBEBEF] transition-colors border border-[#D1D1D6]"
            >
              Clear Search
            </Link>
            <Link
              prefetch={false}
              href="/upload"
              className="min-h-[44px] px-6 py-3 bg-[#000000] text-[#FFFFFF] text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#333333] transition-colors shadow-sm"
            >
              <Upload className="w-3.5 h-3.5" /> Upload Document
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filterTabs: { id: StatusFilter; label: string; count: number }[] = [
    { id: "ALL", label: "All", count: counts.all },
    { id: "COMPLETED", label: "Verified", count: counts.completed },
    { id: "PROCESSING", label: "Analyzing", count: counts.processing },
    { id: "FAILED", label: "Failed", count: counts.failed },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto w-full min-w-0 flex-1">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-light text-[#000000] tracking-tight mb-1.5 sm:mb-2">
            Document Repository
          </h1>
          <p className="text-xs sm:text-sm text-[#666666] break-words">
            {query
              ? `Showing results for "${rawQuery}"`
              : "Manage and review all uploaded contracts and legal agreements."}
          </p>
        </div>
        <Link
          prefetch={false}
          href="/upload"
          className="min-h-[44px] sm:min-h-[38px] bg-[#000000] text-[#FFFFFF] px-4 py-3 sm:py-2.5 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#333333] transition-colors shadow-sm w-full sm:w-auto shrink-0"
        >
          <Upload className="w-3.5 h-3.5" /> Upload Document
        </Link>
      </div>

      {/* Filter Bar + Active Search Chip */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleStatusChange(tab.id)}
                className={`min-h-[36px] px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest border transition-colors tabular-nums cursor-pointer ${
                  active
                    ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                    : "bg-[#FFFFFF] text-[#666666] border-[#D1D1D6] hover:text-[#000000] hover:border-[#000000]"
                }`}
              >
                {tab.label}
                <span className={`ml-1.5 ${active ? "text-[#A3A3A3]" : "text-[#999999]"}`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {query && (
          <Link
            prefetch={false}
            href="/documents"
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FFFFFF] border border-[#000000] text-[10px] font-bold uppercase tracking-widest text-[#000000] hover:bg-[#EBEBEF] transition-colors"
          >
            <span>Filter: {rawQuery}</span>
            <X className="w-3 h-3" />
          </Link>
        )}
      </div>

      {isAnalyzingComplete && analyzingDoc && (
        <div className="mb-6 flex items-start sm:items-center gap-3 p-4 bg-[#E6F4E6] border border-[#B3E6B3]">
          <CheckCircle2 className="w-4 h-4 text-[#008800] shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-xs font-bold text-[#008800] break-words">
            {analyzingDoc} is Verified! Opening Analysis Workspace...
          </p>
        </div>
      )}

      {/* Mobile Card List (< sm) */}
      <div className="sm:hidden flex flex-col bg-[#FFFFFF] border border-[#D1D1D6] shadow-[0_2px_10px_rgba(0,0,0,0.02)] overflow-hidden min-w-0">
        {isLoading ? (
          <div className="divide-y divide-[#EBEBEF]">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="p-4 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 shrink-0" />
                  <Skeleton className="h-4 w-48" />
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-[#F4F4F6]">
                  <Skeleton className="h-5 w-16" />
                  <div className="flex gap-2">
                    <Skeleton className="h-7 w-20" />
                    <Skeleton className="h-7 w-7" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : safeDocs.length === 0 ? (
          <div className="p-10 text-center text-[#666666] flex flex-col items-center">
            <File className="w-7 h-7 mb-3 text-[#D1D1D6]" />
            <p className="text-xs font-bold text-[#000000]">No matching documents</p>
            <p className="text-[11px] mt-1">Adjust your filter or upload a document.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#EBEBEF]">
            {safeDocs.map((doc, i) => {
              const name = doc.filename || doc.id || "Document";
              const analyzeHref = doc.slug
                ? `/analyze/${doc.slug}`
                : `/analyze?doc=${encodeURIComponent(name)}`;

              return (
                <div key={name + i} className="p-4 flex flex-col gap-3 min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 bg-[#F4F4F6] border border-[#EBEBEF] shrink-0">
                      <File className="w-4 h-4 text-[#000000]" />
                    </div>
                    <span className="font-bold text-[#000000] text-xs break-all leading-snug">
                      {name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#F4F4F6]">
                    <StatusBadge status={doc.status} />
                    <div className="flex items-center gap-2 shrink-0">
                      {doc.status === "COMPLETED" && (
                        <Link
                          prefetch={false}
                          href={analyzeHref}
                          className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 bg-[#000000] text-[#FFFFFF] text-[9px] font-bold uppercase tracking-widest hover:bg-[#333333] transition-colors"
                        >
                          Analyze <ArrowUpRight className="w-3 h-3" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(name)}
                        disabled={deletingName === name}
                        aria-label={`Delete ${name}`}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center p-2 text-[#999999] hover:text-[#CC0000] hover:bg-[#FFF0F0] border border-[#EBEBEF] transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {deletingName === name ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Pagination
          page={currentPage}
          pageSize={pageSize}
          total={total}
          totalPages={totalPages}
          onPageChange={setPage}
          onPageSizeChange={handlePageSizeChange}
          pageSizeOptions={[5, 10, 20, 50]}
          isFetching={isFetching}
        />
      </div>

      {/* Tablet & Desktop Table (>= sm) */}
      <div className="hidden sm:block bg-[#FFFFFF] border border-[#D1D1D6] shadow-[0_2px_10px_rgba(0,0,0,0.02)] overflow-hidden w-full">
        <div className="overflow-x-auto overscroll-contain w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#D1D1D6] bg-[#FAFAFA]">
                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-widest text-[#666666]">
                  Document Name
                </th>
                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-widest text-[#666666]">
                  Status
                </th>
                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-widest text-[#666666] text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {isLoading ? (
                [0, 1, 2, 3, 4].map((idx) => (
                  <tr key={idx} className="border-b border-[#EBEBEF] last:border-b-0">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-8 w-8 shrink-0" />
                        <Skeleton className="h-4 w-56" />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Skeleton className="h-6 w-20" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Skeleton className="h-7 w-20" />
                        <Skeleton className="h-7 w-7" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : safeDocs.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-[#666666]">
                    <div className="flex flex-col items-center justify-center">
                      <File className="w-8 h-8 mb-3 text-[#D1D1D6]" />
                      <p className="text-sm font-bold text-[#000000]">No matching documents</p>
                      <p className="text-xs mt-1">Adjust your filter or upload a document.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                safeDocs.map((doc, i) => {
                  const name = doc.filename || doc.id || "Document";
                  const analyzeHref = doc.slug
                    ? `/analyze/${doc.slug}`
                    : `/analyze?doc=${encodeURIComponent(name)}`;

                  return (
                    <tr
                      key={name + i}
                      className="border-b border-[#EBEBEF] last:border-b-0 hover:bg-[#F9F9FB] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2 bg-[#F4F4F6] border border-[#EBEBEF] shrink-0">
                            <File className="w-4 h-4 text-[#000000]" />
                          </div>
                          <span className="font-bold text-[#000000] text-xs truncate max-w-[260px] lg:max-w-md">
                            {name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={doc.status} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {doc.status === "COMPLETED" && (
                            <Link
                              prefetch={false}
                              href={analyzeHref}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#000000] text-[#FFFFFF] text-[9px] font-bold uppercase tracking-widest hover:bg-[#333333] transition-colors"
                            >
                              Analyze <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDelete(name)}
                            disabled={deletingName === name}
                            title="Delete document"
                            aria-label={`Delete ${name}`}
                            className="p-2 text-[#999999] hover:text-[#CC0000] hover:bg-[#FFF0F0] transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {deletingName === name ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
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
          pageSizeOptions={[5, 10, 20, 50]}
          isFetching={isFetching}
        />
      </div>
    </div>
  );
}

export default function DocumentsPage() {
  return (
    <Suspense fallback={<DocumentsSkeleton />}>
      <DocumentsContent />
    </Suspense>
  );
}
