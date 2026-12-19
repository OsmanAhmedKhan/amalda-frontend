"use client";

import { useState, useMemo } from "react";
import { computeWordDiff } from "@/lib/word-diff";
import {
  ArrowRightLeft,
  AlertOctagon,
  CheckCircle2,
  Check,
  Copy,
} from "lucide-react";

interface RedlineClauseBoxProps {
  originalText?: string;
  safeAlternative?: string;
  isCopied: boolean;
  onCopyClean: (text: string) => void;
}

export default function RedlineClauseBox({
  originalText,
  safeAlternative,
  isCopied,
  onCopyClean,
}: RedlineClauseBoxProps) {
  const canShowRedline = Boolean(originalText?.trim() && safeAlternative?.trim());
  const [viewMode, setViewMode] = useState<"redline" | "clean">(
    canShowRedline ? "redline" : "clean"
  );

  const diff = useMemo(() => {
    if (!canShowRedline) return null;
    return computeWordDiff(originalText!, safeAlternative!);
  }, [canShowRedline, originalText, safeAlternative]);

  return (
    <div className="flex flex-col border border-[#E4E4E7] bg-[#FFFFFF] overflow-hidden shadow-xs min-w-0">
      {/* Header Bar */}
      <div className="bg-[#FAFAFB] px-3 sm:px-4 py-2.5 border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <ArrowRightLeft className="w-3.5 h-3.5 text-[#52525B] shrink-0" />
          <span className="text-[11px] font-semibold tracking-tight text-[#0A0A0C]">
            Clause Revision
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canShowRedline && (
            <div
              role="group"
              aria-label="Revision view mode"
              className="inline-flex border border-[#D4D4D8] bg-[#FFFFFF]"
            >
              <button
                type="button"
                onClick={() => setViewMode("redline")}
                className={`min-h-[34px] sm:min-h-[30px] px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  viewMode === "redline"
                    ? "bg-[#0A0A0C] text-[#FFFFFF]"
                    : "text-[#52525B] hover:text-[#0A0A0C]"
                }`}
              >
                Redline Diff
              </button>
              <button
                type="button"
                onClick={() => setViewMode("clean")}
                className={`min-h-[34px] sm:min-h-[30px] px-2.5 py-1 text-[11px] font-medium border-l border-[#D4D4D8] transition-colors cursor-pointer ${
                  viewMode === "clean"
                    ? "bg-[#0A0A0C] text-[#FFFFFF]"
                    : "text-[#52525B] hover:text-[#0A0A0C]"
                }`}
              >
                Clean View
              </button>
            </div>
          )}

          {safeAlternative && (
            <button
              type="button"
              onClick={() => onCopyClean(safeAlternative)}
              className="min-h-[34px] sm:min-h-[30px] inline-flex items-center gap-1.5 text-[11px] font-medium text-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] active:bg-[#A7F3D0] border border-[#A7F3D0] px-2.5 py-1 transition-colors shrink-0 cursor-pointer"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Clean Clause</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      {viewMode === "redline" && diff ? (
        <div className="flex flex-col min-w-0">
          <div className="p-3.5 sm:p-5 bg-[#FFFFFF] text-xs sm:text-[13.5px] font-serif leading-[1.85] text-[#18181B] break-words whitespace-pre-wrap">
            {diff.parts.map((part, idx) => {
              if (part.type === "delete") {
                return (
                  <del
                    key={idx}
                    className="bg-[#FEF2F2] text-[#B91C1C] line-through decoration-[#EF4444]/80 px-1 mx-0.5 rounded-[2px]"
                  >
                    {part.value}
                  </del>
                );
              }
              if (part.type === "insert") {
                return (
                  <ins
                    key={idx}
                    className="bg-[#ECFDF5] text-[#065F46] no-underline border-b border-[#10B981]/70 px-1 mx-0.5 rounded-[2px] font-medium"
                  >
                    {part.value}
                  </ins>
                );
              }
              return <span key={idx}>{part.value}</span>;
            })}
          </div>

          {/* Subtle Redline Legend & Stats */}
          <div className="px-3.5 sm:px-4 py-2 bg-[#FAFAFB] border-t border-[#F0F0F3] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#71717A]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#FEF2F2] border border-[#FECACA] inline-block shrink-0" />
                Removed risk language
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#ECFDF5] border border-[#A7F3D0] inline-block shrink-0" />
                Added protection
              </span>
            </div>
            <div className="font-mono text-[10px] tabular-nums flex items-center gap-2.5">
              <span className="text-[#B91C1C]">-{diff.removedWords} words</span>
              <span className="text-[#047857]">+{diff.addedWords} words</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-[#E4E4E7] min-w-0">
          {originalText && (
            <div className="w-full md:w-1/2 p-3.5 sm:p-5 bg-[#FEF2F2]/40 min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B91C1C] mb-2.5 flex items-center gap-1.5">
                <AlertOctagon className="w-3.5 h-3.5 shrink-0" /> Original Flagged Text
              </span>
              <p className="text-xs sm:text-[13px] text-[#7F1D1D] font-serif leading-relaxed break-words">
                &quot;{originalText}&quot;
              </p>
            </div>
          )}
          {safeAlternative && (
            <div className="w-full md:w-1/2 p-3.5 sm:p-5 bg-[#ECFDF5]/40 min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#047857] mb-2.5 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Safe Clause Synthesis
              </span>
              <p className="text-xs sm:text-[13px] text-[#064E3B] font-medium leading-relaxed break-words">
                {safeAlternative}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
