"use client";

import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

export const RISK_AUDIT_STAGES = [
  "Parsing Clauses",
  "Financial Agent",
  "Termination Agent",
  "Compliance Agent",
  "Synthesizing Report",
] as const;

export const DEEP_DIVE_STAGES = [
  "Retrieving Context",
  "Legal Reasoning",
  "Verifying Citations",
  "Drafting Response",
] as const;

interface AgentProgressStepperProps {
  stages: readonly string[];
  activeIndex: number;
  isRiskAudit?: boolean;
}

export default function AgentProgressStepper({
  stages,
  activeIndex,
  isRiskAudit = true,
}: AgentProgressStepperProps) {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - start) / 1000));
    }, 500);
    return () => clearInterval(timer);
  }, []);

  const clampedIndex = Math.min(Math.max(activeIndex, 0), stages.length - 1);

  return (
    <div className="bg-[#FFFFFF] border border-[#E4E4E7] p-4 sm:p-5 shadow-xs mb-4">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <span className="h-2 w-2 rounded-full bg-[#0A0A0C] animate-pulse shrink-0" />
          <span className="text-xs font-semibold text-[#0A0A0C] truncate">
            {isRiskAudit ? "Running Multi-Agent Audit" : "Analyzing Contract"}
          </span>
        </div>
        <span className="text-[11px] font-mono tabular-nums text-[#71717A] shrink-0">
          {elapsedSec}s
        </span>
      </div>

      {/* Horizontal Step Rail (wraps cleanly on narrow screens) */}
      <ol className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2">
        {stages.map((label, idx) => {
          const isCompleted = idx < clampedIndex;
          const isActive = idx === clampedIndex;

          return (
            <li
              key={label}
              className={`flex items-center gap-2 px-2.5 py-2 border text-[11px] transition-colors ${
                isCompleted
                  ? "bg-[#FAFAFB] border-[#E4E4E7] text-[#52525B]"
                  : isActive
                  ? "bg-[#0A0A0C] border-[#0A0A0C] text-[#FFFFFF] font-medium"
                  : "bg-[#FFFFFF] border-[#F0F0F3] text-[#A1A1AA]"
              }`}
            >
              <span className="shrink-0 flex items-center justify-center w-4 h-4">
                {isCompleted ? (
                  <Check className="w-3.5 h-3.5 text-[#059669]" strokeWidth={2.5} />
                ) : isActive ? (
                  <Loader2 className="w-3.5 h-3.5 text-[#FFFFFF] animate-spin" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4D4D8]" />
                )}
              </span>
              <span className="truncate">{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
