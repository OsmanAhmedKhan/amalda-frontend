"use client";

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Loader2 } from "lucide-react";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange?: (nextSize: number) => void;
  pageSizeOptions?: number[];
  isFetching?: boolean;
  itemLabel?: string;
}

function getPageNumbers(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | "ellipsis")[] = [1];

  if (current > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (current < total - 2) {
    pages.push("ellipsis");
  }

  pages.push(total);
  return pages;
}

export default function Pagination({
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20, 50],
  isFetching = false,
  itemLabel = "documents",
}: PaginationProps) {
  if (total === 0) return null;

  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotalPages);
  const startIdx = (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(safePage * pageSize, total);
  const pageNumbers = getPageNumbers(safePage, safeTotalPages);

  return (
    <div className="bg-[#FAFAFA] border-t border-[#D1D1D6] px-3.5 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full min-w-0">
      {/* Left: Range Summary + Page Size Selector */}
      <div className="flex flex-wrap items-center justify-between sm:justify-start gap-x-4 gap-y-2 text-[11px] text-[#666666] min-w-0">
        <div className="inline-flex items-center gap-2 tabular-nums">
          <span>
            Showing{" "}
            <strong className="font-bold text-[#000000]">
              {startIdx}–{endIdx}
            </strong>{" "}
            of <strong className="font-bold text-[#000000]">{total}</strong> {itemLabel}
          </span>
          {isFetching && <Loader2 className="w-3 h-3 animate-spin text-[#000000] shrink-0" />}
        </div>

        {onPageSizeChange && (
          <label className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#666666] shrink-0">
            <span>Rows</span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-9 sm:h-8 px-2 bg-[#FFFFFF] border border-[#D1D1D6] text-[#000000] text-[16px] sm:text-xs font-semibold focus:outline-none focus:border-[#000000] cursor-pointer"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {/* Right: Responsive Page Controls */}
      <nav
        aria-label="Pagination"
        className="flex items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto"
      >
        {/* Mobile compact indicator */}
        <span className="sm:hidden text-[10px] font-bold uppercase tracking-widest text-[#666666] tabular-nums">
          Page <strong className="text-[#000000]">{safePage}</strong> / {safeTotalPages}
        </span>

        <div className="inline-flex items-center border border-[#D1D1D6] bg-[#FFFFFF] divide-x divide-[#D1D1D6]">
          <button
            type="button"
            onClick={() => onPageChange(1)}
            disabled={safePage <= 1 || isFetching}
            aria-label="First page"
            className="hidden sm:inline-flex h-8 w-8 items-center justify-center text-[#000000] hover:bg-[#F4F4F6] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage <= 1 || isFetching}
            aria-label="Previous page"
            className="h-9 sm:h-8 px-3 sm:px-2 inline-flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#000000] hover:bg-[#F4F4F6] active:bg-[#EBEBEF] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="sm:hidden">Prev</span>
          </button>

          {/* Desktop numbered buttons */}
          <div className="hidden sm:inline-flex divide-x divide-[#D1D1D6]">
            {pageNumbers.map((item, idx) =>
              item === "ellipsis" ? (
                <span
                  key={`e-${idx}`}
                  className="h-8 min-w-[32px] px-1.5 inline-flex items-center justify-center text-xs text-[#8E8E93] select-none"
                >
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => onPageChange(item)}
                  disabled={isFetching}
                  aria-current={item === safePage ? "page" : undefined}
                  className={`h-8 min-w-[32px] px-2 inline-flex items-center justify-center text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                    item === safePage
                      ? "bg-[#000000] text-[#FFFFFF]"
                      : "text-[#000000] hover:bg-[#F4F4F6]"
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage >= safeTotalPages || isFetching}
            aria-label="Next page"
            className="h-9 sm:h-8 px-3 sm:px-2 inline-flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#000000] hover:bg-[#F4F4F6] active:bg-[#EBEBEF] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <span className="sm:hidden">Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onPageChange(safeTotalPages)}
            disabled={safePage >= safeTotalPages || isFetching}
            aria-label="Last page"
            className="hidden sm:inline-flex h-8 w-8 items-center justify-center text-[#000000] hover:bg-[#F4F4F6] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </nav>
    </div>
  );
}
