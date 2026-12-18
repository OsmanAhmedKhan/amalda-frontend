"use client";

import {
  FileText,
  ArrowUpRight,
  Lock,
  ShieldCheck,
  Check,
  BookOpen,
} from "lucide-react";

interface AuthShowcasePanelProps {
  mode: "login" | "signup";
}

export default function AuthShowcasePanel({ mode }: AuthShowcasePanelProps) {
  const isLogin = mode === "login";

  return (
    <div className="hidden lg:flex lg:w-[55%] xl:w-[60%] h-full bg-[#080808] relative flex-col justify-between overflow-hidden border-l border-[#222222]">
      {/* Architectural Top Bar */}
      <div className="w-full px-10 xl:px-14 h-16 border-b border-[#1F1F1F] flex items-center justify-between shrink-0">
        <span className="text-[11px] font-semibold tracking-wide text-[#FFFFFF]">
          AMALDA Legal
        </span>
        <span className="text-[11px] text-[#8A8A8A]">
          {isLogin ? "Contract Review Workspace" : "Private Legal Workspace"}
        </span>
      </div>

      {/* Main Centered Editorial Showcase */}
      <div className="flex-1 flex flex-col justify-center px-10 xl:px-14 2xl:px-20 py-8 min-h-0">
        <div className="w-full max-w-2xl mx-auto flex flex-col gap-7">
          {/* Headline */}
          <div>
            <h2 className="text-3xl xl:text-[40px] font-light text-[#FFFFFF] tracking-tight leading-[1.14] mb-3">
              {isLogin ? (
                <>
                  Every clause,{" "}
                  <span className="font-semibold">clearly understood.</span>
                </>
              ) : (
                <>
                  Start reviewing{" "}
                  <span className="font-semibold">in minutes.</span>
                </>
              )}
            </h2>
            <p className="text-[#A3A3A3] text-sm leading-relaxed max-w-xl">
              {isLogin
                ? "Spot unfavorable terms, compare cleaner wording, and trace every note directly back to the original page."
                : "Bring your existing agreements, review flagged language side by side, and export clean summaries ready to share."}
            </p>
          </div>

          {/* High-Contrast White Paper Preview Sheet */}
          {isLogin ? (
            <div className="bg-[#FFFFFF] text-[#000000] border border-[#2A2A2A] shadow-[0_28px_70px_rgba(0,0,0,0.65)]">
              {/* Sheet Header */}
              <div className="px-5 py-3.5 border-b border-[#E5E5EA] flex items-center justify-between gap-3 bg-[#FAFAFA]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-[#000000] shrink-0" />
                  <span className="text-xs font-semibold text-[#000000] truncate">
                    Master Services Agreement.pdf
                  </span>
                </div>
                <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-[#000000] text-[#FFFFFF] shrink-0">
                  High Priority
                </span>
              </div>

              {/* Clause Comparison Body */}
              <div className="p-5 xl:p-6">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-semibold text-[#666666]">
                    Section 8 · Limitation of Liability
                  </span>
                  <span className="text-[11px] font-medium text-[#000000]">
                    Suggested Revision
                  </span>
                </div>

                <p className="font-serif text-[13.5px] xl:text-[14px] leading-[1.85] text-[#1A1A1A]">
                  Each party shall be responsible for{" "}
                  <del className="bg-[#F4F4F6] text-[#737373] line-through decoration-[#000000] px-1 mx-0.5">
                    all indirect, incidental, or unlimited damages arising from this agreement
                  </del>{" "}
                  <ins className="bg-[#000000] text-[#FFFFFF] no-underline px-1.5 py-0.5 mx-0.5 font-sans text-[12.5px] font-medium">
                    direct damages from a material breach, capped at fees paid in the prior twelve months
                  </ins>
                  .
                </p>
              </div>

              {/* Sheet Footer */}
              <div className="px-5 py-3 bg-[#FAFAFA] border-t border-[#E5E5EA] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#525252]">
                  <BookOpen className="w-3.5 h-3.5 text-[#000000]" />
                  Verified on Page 4
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#000000]">
                  Copy clean wording <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-[#FFFFFF] text-[#000000] border border-[#2A2A2A] shadow-[0_28px_70px_rgba(0,0,0,0.65)]">
              {/* Sheet Header */}
              <div className="px-5 py-3.5 border-b border-[#E5E5EA] flex items-center justify-between bg-[#FAFAFA]">
                <span className="text-xs font-semibold text-[#000000]">
                  Your Contract Workspace
                </span>
                <span className="text-[11px] text-[#666666]">
                  PDF, Word, Excel, PowerPoint, Scans
                </span>
              </div>

              {/* Clean Document Rows */}
              <div className="divide-y divide-[#EBEBEF]">
                {[
                  {
                    name: "Master Services Agreement",
                    detail: "Liability cap and termination terms reviewed",
                    status: "Ready",
                  },
                  {
                    name: "Mutual Non-Disclosure Agreement",
                    detail: "Confidentiality duration and exclusions checked",
                    status: "Ready",
                  },
                  {
                    name: "Commercial Vendor Agreement",
                    detail: "Indemnity and renewal clauses flagged",
                    status: "In Review",
                  },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="px-5 py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <FileText className="w-4 h-4 text-[#000000] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#000000] truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-[#666666] truncate mt-0.5">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 text-[10px] font-semibold shrink-0 border ${
                        item.status === "Ready"
                          ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                          : "bg-[#F4F4F6] text-[#000000] border-[#D1D1D6]"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>

              {/* Sheet Footer */}
              <div className="px-5 py-3 bg-[#FAFAFA] border-t border-[#E5E5EA] flex items-center justify-between text-xs text-[#525252]">
                <span>Every finding linked to its source page</span>
                <span className="font-semibold text-[#000000]">Export ready</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Full-Width Architectural 3-Column Bottom Rail */}
      <div className="w-full border-t border-[#1F1F1F] grid grid-cols-3 divide-x divide-[#1F1F1F] shrink-0 bg-[#050505]">
        <div className="px-6 xl:px-8 py-5">
          <div className="flex items-center gap-2 text-[#FFFFFF] mb-1">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-semibold">Private by default</span>
          </div>
          <p className="text-[11px] text-[#8A8A8A] leading-relaxed">
            Your contracts remain isolated to your workspace.
          </p>
        </div>

        <div className="px-6 xl:px-8 py-5">
          <div className="flex items-center gap-2 text-[#FFFFFF] mb-1">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-semibold">Source-verified</span>
          </div>
          <p className="text-[11px] text-[#8A8A8A] leading-relaxed">
            Every note points directly to the exact page.
          </p>
        </div>

        <div className="px-6 xl:px-8 py-5">
          <div className="flex items-center gap-2 text-[#FFFFFF] mb-1">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-semibold">Built for clarity</span>
          </div>
          <p className="text-[11px] text-[#8A8A8A] leading-relaxed">
            Clean revisions and memos ready to share.
          </p>
        </div>
      </div>
    </div>
  );
}
