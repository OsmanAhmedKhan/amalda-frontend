"use client";

import { useState, useEffect, useRef, memo, useCallback, Fragment } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  getDocumentsAction,
  getAnalysisHistoryAction,
  type PaginatedDocumentRecord,
} from "@/app/actions/engine-actions";
import { Skeleton } from "@/components/Skeleton";
import { useNetworkProfile } from "@/hooks/useNetworkProfile";
import {
  RISK_AUDIT_STAGES,
  DEEP_DIVE_STAGES,
} from "@/components/AgentProgressStepper";
import {
  Loader2, AlertTriangle, FileSearch, ChevronRight, ChevronDown, Send,
  Activity, ShieldAlert, Target,
  BrainCircuit, Download, Users, MapPin, BookOpen,
  Check, ShieldCheck, ShieldOff,
  Lightbulb, Network, Search, FileText, Mail, History, Microscope
} from "lucide-react";
import dynamic from "next/dynamic";

const OVERLAY_EVENT = "amalda:overlay-open";

export interface UserAuditProfile {
  fullName?: string;
  jobTitle?: string;
  organization?: string;
  defaultJurisdiction?: string;
  riskSensitivity?: string;
  includeCitations?: boolean;
}

const CustomDocumentViewer = dynamic(
  () => import("@/components/CustomDocumentViewer"),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-col items-center justify-center h-full bg-[#F4F4F6] p-6">
        <div className="w-full max-w-sm bg-[#FFFFFF] border border-[#D1D1D6] p-6 space-y-3">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
          <Skeleton className="h-3 w-3/4" />
        </div>
      </div>
    ),
  }
);

const RedlineClauseBox = dynamic(() => import("@/components/RedlineClauseBox"), {
  ssr: false,
  loading: () => <Skeleton className="h-36 w-full border border-[#D1D1D6]" />,
});

const AgentProgressStepper = dynamic(
  () => import("@/components/AgentProgressStepper"),
  {
    ssr: false,
    loading: () => <Skeleton className="h-24 w-full border border-[#D1D1D6]" />,
  }
);

interface SourceCitation {
  page_number: number;
  snippet: string;
}

interface GroupedCitation {
  pageNumber: number;
  count: number;
  snippets: string[];
}

function groupCitationsByPage(sources: SourceCitation[]): GroupedCitation[] {
  const map = new Map<number, { count: number; snippets: string[] }>();

  for (const src of sources) {
    const pageNum = Number(src.page_number) || 1;
    const entry = map.get(pageNum) || { count: 0, snippets: [] };
    entry.count += 1;
    const clean = (src.snippet || "").trim();
    if (clean && !entry.snippets.includes(clean)) {
      entry.snippets.push(clean);
    }
    map.set(pageNum, entry);
  }

  return Array.from(map.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([pageNumber, info]) => ({
      pageNumber,
      count: info.count,
      snippets: info.snippets,
    }));
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
  activeStepIndex?: number;
  sources?: SourceCitation[];
  isRiskReport?: boolean;
  risk_level?: string;
  risk_percentage?: number;
  confidence_score?: number;
  exposure_type?: string;
  impact?: string;
  likelihood?: string;
  metadata_parties?: string;
  metadata_jurisdiction?: string;
  metadata_governing_law?: string;
  original_text?: string;
  xai_analysis?: string;
  safe_alternative?: string;
  strategic_action_plan?: string;
}

function renderInlineMarkdown(text: string): React.ReactNode {
  const normalized = text.replace(/<br\s*\/?>/gi, "\n");
  const lines = normalized.split("\n");

  return lines.map((line, lineIdx) => {
    const tokens = line.split(/(~~[^~]+~~|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g);
    return (
      <Fragment key={lineIdx}>
        {tokens.map((token, i) => {
          if (token.startsWith("~~") && token.endsWith("~~") && token.length > 4) {
            return (
              <del
                key={i}
                className="line-through text-red-700 bg-red-50/70 px-0.5"
              >
                {token.slice(2, -2)}
              </del>
            );
          }
          if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
            return (
              <strong key={i} className="font-bold text-gray-900">
                {token.slice(2, -2)}
              </strong>
            );
          }
          if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
            return (
              <em key={i} className="italic text-gray-800">
                {token.slice(1, -1)}
              </em>
            );
          }
          if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
            return (
              <code
                key={i}
                className="px-1 py-0.5 bg-gray-100 border border-gray-200 font-mono text-[11px] text-gray-900"
              >
                {token.slice(1, -1)}
              </code>
            );
          }
          return <Fragment key={i}>{token}</Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </Fragment>
    );
  });
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

const RichMarkdown = memo(function RichMarkdown({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim().toLowerCase();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length && lines[i].trim().startsWith("```")) {
        i++;
      }

      const isDiff = lang === "diff";
      blocks.push(
        <div
          key={`code-${i}`}
          className="my-3 border border-gray-200 bg-slate-50 overflow-x-auto text-xs font-mono leading-relaxed"
        >
          {isDiff ? (
            <div className="divide-y divide-gray-100">
              {codeLines.map((cl, idx) => {
                const isDel = cl.startsWith("- ");
                const isAdd = cl.startsWith("+ ");
                return (
                  <div
                    key={idx}
                    className={`px-3 py-1.5 whitespace-pre-wrap break-words ${
                      isDel
                        ? "bg-red-50 text-red-900 border-l-2 border-red-500"
                        : isAdd
                        ? "bg-emerald-50 text-emerald-950 border-l-2 border-emerald-600"
                        : "text-gray-800 font-semibold bg-slate-100/70"
                    }`}
                  >
                    {cl}
                  </div>
                );
              })}
            </div>
          ) : (
            <pre className="p-3.5 text-gray-800 whitespace-pre-wrap break-words">
              <code>{codeLines.join("\n")}</code>
            </pre>
          )}
        </div>
      );
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="my-3.5 border-gray-200" />);
      i++;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      const headingClass =
        level <= 2
          ? "text-sm sm:text-[15px] font-bold text-gray-900 mt-4 mb-1.5 tracking-tight"
          : "text-xs sm:text-sm font-bold text-gray-900 mt-3.5 mb-1 tracking-tight";
      blocks.push(
        <h3 key={`h-${i}`} className={headingClass}>
          {renderInlineMarkdown(headingText)}
        </h3>
      );
      i++;
      continue;
    }

    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
    ) {
      const headers = parseTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(parseTableRow(lines[i]));
        i++;
      }

      blocks.push(
        <div key={`tbl-${i}`} className="my-3 overflow-x-auto border border-gray-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-gray-200">
                {headers.map((h, hIdx) => (
                  <th
                    key={hIdx}
                    className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-gray-700 border-r border-gray-200 last:border-r-0"
                  >
                    {renderInlineMarkdown(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="bg-white align-top">
                  {headers.map((_h, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-3 py-2.5 text-gray-800 leading-relaxed border-r border-gray-200 last:border-r-0 min-w-[140px]"
                    >
                      {renderInlineMarkdown(row[cIdx] || "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="my-3 pl-3.5 py-2 pr-3 bg-slate-50 border-l-2 border-black text-gray-700 font-serif text-xs sm:text-[13px] leading-relaxed"
        >
          {renderInlineMarkdown(quoteLines.join("\n"))}
        </blockquote>
      );
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-2.5 pl-4 list-disc space-y-1.5 text-gray-800">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const startNum = parseInt(trimmed.match(/^(\d+)\.\s+/)?.[1] || "1", 10);
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          start={startNum}
          className="my-2.5 pl-5 list-decimal space-y-1.5 text-gray-800"
        >
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("```") &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim()) &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith(">") &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !(
        lines[i].trim().includes("|") &&
        i + 1 < lines.length &&
        /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
      )
    ) {
      paraLines.push(lines[i]);
      i++;
    }

    blocks.push(
      <p key={`p-${i}`} className="my-2 text-gray-800 leading-relaxed">
        {renderInlineMarkdown(paraLines.join("\n"))}
      </p>
    );
  }

  return (
    <div className="text-xs sm:text-[14px] text-gray-800 font-sans break-words w-full min-w-0">
      {blocks}
    </div>
  );
});

interface DocumentSelectorProps {
  docs: PaginatedDocumentRecord[];
  value: string | null;
  onChange: (filename: string | null) => void;
  disabled?: boolean;
  className?: string;
}

function DocumentSelector({
  docs,
  value,
  onChange,
  disabled = false,
  className = "w-full",
}: DocumentSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOverlayOpen = (e: Event) => {
      const source = (e as CustomEvent<{ source?: string }>).detail?.source;
      if (source !== "doc-selector") {
        setIsOpen(false);
      }
    };
    window.addEventListener(OVERLAY_EVENT, onOverlayOpen);
    return () => window.removeEventListener(OVERLAY_EVENT, onOverlayOpen);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDownOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDownOutside);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDownOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const toggleOpen = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) {
      window.dispatchEvent(
        new CustomEvent(OVERLAY_EVENT, { detail: { source: "doc-selector" } })
      );
    }
  };

  return (
    <div ref={containerRef} className={`relative min-w-0 ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Select active document"
        onClick={toggleOpen}
        className={`w-full min-w-0 min-h-[42px] sm:min-h-[36px] flex items-center justify-between gap-2 bg-[#FFFFFF] border px-3 py-2 text-left transition-colors disabled:opacity-50 cursor-pointer ${
          isOpen
            ? "border-[#000000] ring-1 ring-[#000000]"
            : "border-[#D1D1D6] hover:border-[#000000]"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <FileText className="w-3.5 h-3.5 text-[#666666] shrink-0" />
          <span
            className={`text-xs font-semibold truncate block ${
              value ? "text-[#000000]" : "text-[#666666]"
            }`}
          >
            {value || "Select a document..."}
          </span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#666666] shrink-0 transition-transform duration-150 ${
            isOpen ? "rotate-180 text-[#000000]" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+4px)] w-full bg-[#FFFFFF] border border-[#000000] shadow-xl z-40 overflow-hidden"
        >
          <div className="max-h-[50dvh] sm:max-h-60 overflow-y-auto overscroll-contain divide-y divide-[#F4F4F6]">
            {docs.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-[#666666]">
                No documents available
              </div>
            ) : (
              docs.map((doc, i) => {
                const filename = doc.filename || "";
                const isSelected = filename === value;
                const isCompleted = doc.status === "COMPLETED";
                const isFailed = doc.status === "FAILED";

                return (
                  <button
                    key={`${filename}-${i}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(filename || null);
                      setIsOpen(false);
                    }}
                    className={`w-full min-w-0 min-h-[42px] sm:min-h-[38px] px-3 py-2.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#000000] text-[#FFFFFF]"
                        : "bg-[#FFFFFF] text-[#000000] hover:bg-[#F4F4F6]"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span
                        className={`w-1.5 h-1.5 shrink-0 ${
                          isCompleted
                            ? "bg-[#008800]"
                            : isFailed
                            ? "bg-[#CC0000]"
                            : "bg-[#999999]"
                        }`}
                      />
                      <span className="text-xs font-semibold truncate block">{filename}</span>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface QueryComposerProps {
  activeDoc: string | null;
  isProcessing: boolean;
  isAnalyzing: boolean;
  isLoadingHistory: boolean;
  onSubmitQuery: (queryText: string) => void;
}

const QueryComposer = memo(function QueryComposer({
  activeDoc,
  isProcessing,
  isAnalyzing,
  isLoadingHistory,
  onSubmitQuery,
}: QueryComposerProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isDisabled = isAnalyzing || isLoadingHistory || !activeDoc;

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || isDisabled) return;
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    onSubmitQuery(trimmed);
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="bg-[#FFFFFF] border-t border-[#D1D1D6] shrink-0 z-10 flex flex-col print:hidden">
      <div className="px-3 py-2.5 sm:px-4 sm:py-3.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        {isProcessing ? (
          <div className="flex items-center gap-3 px-3.5 py-3 bg-[#F4F4F6] border border-[#D1D1D6]">
            <Loader2 className="w-4 h-4 text-[#000000] animate-spin shrink-0" />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#000000]">
              Processing Document...
            </span>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className={`flex items-end gap-2 bg-[#FAFAFA] border border-[#D1D1D6] pl-3 pr-1.5 py-1.5 sm:pl-4 sm:pr-2 sm:py-2 transition-colors focus-within:bg-[#FFFFFF] focus-within:border-[#000000] focus-within:ring-1 focus-within:ring-[#000000] ${
              isDisabled ? "opacity-60" : ""
            }`}
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={value}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              disabled={isDisabled}
              aria-label="Ask a question about this contract"
              placeholder={
                !activeDoc
                  ? "Select a document first..."
                  : isLoadingHistory
                  ? "Syncing audit history..."
                  : "Ask about this contract..."
              }
              className="flex-1 min-w-0 resize-none bg-transparent text-[#000000] text-[16px] sm:text-sm leading-snug py-1.5 max-h-[120px] overflow-y-auto placeholder:text-[#8E8E93] placeholder:text-xs sm:placeholder:text-sm focus:outline-none disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              aria-label="Send query"
              disabled={isDisabled || !value.trim()}
              className="min-h-[40px] min-w-[40px] sm:min-h-[36px] sm:h-9 sm:px-3.5 sm:w-auto bg-[#000000] text-[#FFFFFF] hover:bg-[#262626] active:bg-[#333333] transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isAnalyzing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-widest">
                    Ask
                  </span>
                  <Send className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}
        {!isProcessing && (
          <div className="hidden sm:flex items-center justify-between mt-1.5 px-0.5 text-[10px] text-[#8E8E93]">
            <span>Enter to send · Shift + Enter for new line</span>
            {activeDoc && <span className="truncate max-w-[55%]">Grounded to {activeDoc}</span>}
          </div>
        )}
      </div>
    </div>
  );
});

const AUDIT_PROMPTS = [
  "Run Full Risk Audit",
  "Identify Financial Liabilities",
  "Analyze Termination Exposure",
];

export default function AnalysisWorkspace({
  userProfile,
  initialDoc = null,
}: {
  userProfile?: UserAuditProfile;
  initialDoc?: string | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pollIntervalMs } = useNetworkProfile();
  const autoDoc = initialDoc || searchParams.get("doc");

  const [selectedDoc, setSelectedDoc] = useState<string | null>(autoDoc || null);
  const [mobileTab, setMobileTab] = useState<"analysis" | "document">("analysis");
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : false
  );

  useEffect(() => {
    const check = () => setIsDesktopViewport(window.innerWidth >= 1024);
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const [targetPage, setTargetPage] = useState<number>(1);
  const [highlightText, setHighlightText] = useState<string>("");
  const [citationPulseId, setCitationPulseId] = useState<number>(0);
  const [citationCycleMap, setCitationCycleMap] = useState<Record<string, number>>({});
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [fileMimeType, setFileMimeType] = useState<string>("application/pdf");
  const [extractedPages, setExtractedPages] = useState<{ pageNumber: number; text: string }[]>([]);
  const [isLoadingPdf, setIsLoadingPdf] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const { data: documents = [] } = useQuery<PaginatedDocumentRecord[]>({
    queryKey: ["documents"],
    queryFn: getDocumentsAction,
    refetchInterval: (query) => {
      if (!pollIntervalMs) return false;
      const data = query.state.data;
      if (!Array.isArray(data) || data.length === 0) return false;
      const hasProcessing = data.some(
        (d) => (d.status !== "COMPLETED" && d.status !== "FAILED") || d.is_ready === false
      );
      return hasProcessing ? pollIntervalMs : false;
    },
  });

  const rawDocs: PaginatedDocumentRecord[] = Array.isArray(documents) ? documents : [];
  const safeDocs = rawDocs.filter(
    (doc) =>
      doc.filename &&
      !doc.filename.toLowerCase().match(/\.(exe|dll)$/i) &&
      doc.filename.toLowerCase() !== "windows_system32_evil.txt"
  );

  const handleSelectDocument = useCallback(
    (filename: string | null) => {
      if (!filename) {
        setSelectedDoc(null);
        router.replace("/analyze");
        return;
      }
      const matched = safeDocs.find((d) => d.filename === filename);
      if (matched?.slug) {
        router.replace(`/analyze/${matched.slug}`);
      } else {
        setSelectedDoc(filename);
      }
    },
    [router, safeDocs]
  );

  const activeDoc = selectedDoc ?? autoDoc ?? null;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    let objectUrl: string | null = null;
    let isCancelled = false;

    const loadFile = async () => {
      if (!activeDoc) {
        setPdfBlobUrl(null);
        setFileMimeType("application/pdf");
        setExtractedPages([]);
        setTargetPage(1);
        setHighlightText("");
        setCitationPulseId(0);
        setIsLoadingPdf(false);
        return;
      }

      setIsLoadingPdf(true);
      setPdfBlobUrl(null);
      setExtractedPages([]);
      setTargetPage(1);
      setHighlightText("");
      setCitationPulseId(0);

      if (activeDoc.toLowerCase().endsWith(".pdf")) {
        setFileMimeType("application/pdf");
        setPdfBlobUrl(`/api/documents/file?doc=${encodeURIComponent(activeDoc)}&raw=1`);
        setIsLoadingPdf(false);
        return;
      }

      try {
        const fileResponse = await fetch(`/api/documents/file?doc=${encodeURIComponent(activeDoc)}`);
        const json = await fileResponse.json();
        if (!json.success) throw new Error("Failed to fetch document data");

        const mime = json.mimeType || "application/pdf";
        const byteCharacters = atob(json.fileData);
        const bytes = new Uint8Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          bytes[i] = byteCharacters.charCodeAt(i);
        }
        const fileBlob = new Blob([bytes], { type: mime });
        objectUrl = URL.createObjectURL(fileBlob);

        if (!isCancelled) {
          setFileMimeType(mime);
          setExtractedPages(Array.isArray(json.extractedPages) ? json.extractedPages : []);
          setPdfBlobUrl(objectUrl);
        }
      } catch (error) {
        console.error("Error loading secure document:", error);
      } finally {
        if (!isCancelled) setIsLoadingPdf(false);
      }
    };

    const loadHistory = async () => {
      if (!activeDoc) {
        setMessages([]);
        setThreadId(null);
        setIsLoadingHistory(false);
        return;
      }

      setIsLoadingHistory(true);
      setMessages([]);
      setThreadId(null);

      try {
        const historyData = await getAnalysisHistoryAction(activeDoc);
        if (!isCancelled) {
          setThreadId(historyData?.thread_id || null);
          setMessages(Array.isArray(historyData?.messages) ? historyData.messages : []);
        }
      } catch (error) {
        console.error("Error loading analysis history:", error);
      } finally {
        if (!isCancelled) setIsLoadingHistory(false);
      }
    };

    loadFile();
    loadHistory();

    return () => {
      isCancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [activeDoc]);

  const runAnalysis = useCallback(
    async (activeQuery: string, isDeepDive: boolean = false) => {
      if (!activeQuery.trim() || isAnalyzing || isLoadingHistory) return;

      setIsAnalyzing(true);
      setHighlightText("");
      setMobileTab("analysis");

      const isRiskAudit = !isDeepDive && AUDIT_PROMPTS.includes(activeQuery);
      const stages = isRiskAudit ? RISK_AUDIT_STAGES : DEEP_DIVE_STAGES;
      const userMsgId = crypto.randomUUID();
      const assistantMsgId = crypto.randomUUID();

      setMessages((prev) => [
        ...prev,
        { id: userMsgId, role: "user", content: activeQuery },
        {
          id: assistantMsgId,
          role: "assistant",
          content: "",
          isStreaming: true,
          activeStepIndex: 0,
          isRiskReport: isRiskAudit,
        },
      ]);

      let currentStepIndex = 0;
      const stepInterval = setInterval(() => {
        currentStepIndex++;
        if (currentStepIndex < stages.length) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? { ...msg, activeStepIndex: currentStepIndex }
                : msg
            )
          );
        } else {
          clearInterval(stepInterval);
        }
      }, 1400);

      let backendQuery = activeQuery;
      if (isRiskAudit) {
        backendQuery = `Perform a targeted legal risk audit on the provided document. Focus on the most dangerous clause. Provide the Original Text of the risky clause, an Explainable AI (XAI) Analysis of why it is a risk (MUST BE PLAIN TEXT, NO MARKDOWN TABLES), a Safe Alternative revision, and a Strategic Action Plan.`;
      }

      try {
        const response = await fetch("/api/analyze/stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: backendQuery,
            thread_id: threadId || undefined,
            document_ids: activeDoc ? [activeDoc] : undefined,
            is_deep_dive: !isRiskAudit,
          }),
        });

        if (!response.ok) throw new Error(`Server responded with ${response.status}`);
        if (!response.body) throw new Error("No stream body");

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            clearInterval(stepInterval);
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? { ...msg, isStreaming: false, activeStepIndex: stages.length }
                  : msg
              )
            );
            setIsAnalyzing(false);
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split("\n\n");
          buffer = events.pop() || "";

          for (const event of events) {
            const lines = event.split("\n");
            for (const line of lines) {
              if (line.startsWith("data:")) {
                const dataStr = line.substring(5).trim();
                if (!dataStr || dataStr === "[DONE]") continue;

                try {
                  const data = JSON.parse(dataStr);
                  if (data.error) throw new Error(data.error);
                  if (data.thread_id) setThreadId(data.thread_id);

                  setMessages((prev) =>
                    prev.map((msg) => {
                      if (msg.id !== assistantMsgId) return msg;
                      return {
                        ...msg,
                        content: data.final_verdict || data.content || msg.content,
                        sources: data.sources || msg.sources,
                        risk_level: data.risk_level || msg.risk_level,
                        risk_percentage: data.risk_percentage || msg.risk_percentage,
                        confidence_score: data.confidence_score || msg.confidence_score,
                        exposure_type: data.exposure_type || msg.exposure_type,
                        impact: data.impact || msg.impact,
                        likelihood: data.likelihood || msg.likelihood,
                        metadata_parties: data.metadata_parties || msg.metadata_parties,
                        metadata_jurisdiction:
                          data.metadata_jurisdiction || msg.metadata_jurisdiction,
                        metadata_governing_law:
                          data.metadata_governing_law || msg.metadata_governing_law,
                        original_text: data.original_text || msg.original_text,
                        xai_analysis: data.xai_analysis || msg.xai_analysis,
                        safe_alternative: data.safe_alternative || msg.safe_alternative,
                        strategic_action_plan:
                          data.strategic_action_plan || msg.strategic_action_plan,
                        isRiskReport: data.isRiskReport ?? msg.isRiskReport,
                      };
                    })
                  );
                } catch {
                  if (!dataStr.startsWith("{")) {
                    setMessages((prev) =>
                      prev.map((msg) =>
                        msg.id === assistantMsgId
                          ? { ...msg, content: msg.content + dataStr.replace(/\\n/g, "\n") }
                          : msg
                      )
                    );
                  }
                }
              }
            }
          }
        }
      } catch (error: unknown) {
        clearInterval(stepInterval);
        console.error("Analysis Error:", error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? {
                  ...msg,
                  content: `Error: ${errorMessage}. Please try again.`,
                  isStreaming: false,
                  activeStepIndex: stages.length,
                }
              : msg
          )
        );
        setIsAnalyzing(false);
      }
    },
    [activeDoc, isAnalyzing, isLoadingHistory, threadId]
  );

  const handleComposerSubmit = useCallback(
    (text: string) => {
      runAnalysis(text, true);
    },
    [runAnalysis]
  );

  const handleGroupedCitationClick = (msgId: string, group: GroupedCitation) => {
    const key = `${msgId}:${group.pageNumber}`;
    const currentIdx = citationCycleMap[key] ?? 0;
    const snippet = group.snippets.length > 0 ? group.snippets[currentIdx % group.snippets.length] : "";

    setTargetPage(group.pageNumber);
    if (snippet && snippet.trim().length > 0) {
      const cleanSnippet = snippet.replace(/[\n\r]/g, " ").replace(/[^\w\s]/g, "").trim();
      const words = cleanSnippet.split(/\s+/).filter((word) => word.length > 3);
      const highlightChunk = words.slice(0, 4).join(" ");
      setHighlightText(highlightChunk.length > 0 ? highlightChunk : cleanSnippet.substring(0, 20));
    } else {
      setHighlightText("");
    }

    setCitationPulseId((prev) => prev + 1);
    setCitationCycleMap((prev) => ({
      ...prev,
      [key]: group.snippets.length > 0 ? (currentIdx + 1) % group.snippets.length : 0,
    }));
    setMobileTab("document");
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportReport = async () => {
    if (messages.length === 0 || isExporting) return;
    setIsExporting(true);
    try {
      const { exportAnalysisReport } = await import("@/lib/export-report");
      await exportAnalysisReport({
        documentName: activeDoc || "Legal Document",
        threadId,
        messages,
        counselProfile: userProfile,
      });
    } catch (error) {
      console.error("Failed to generate PDF memorandum:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const renderVisualMetrics = (msg: ChatMessage) => {
    if (!msg.xai_analysis && !msg.original_text && msg.content && msg.content.length > 500) {
      return <RichMarkdown content={msg.content} />;
    }

    const riskPct = msg.risk_percentage || 50;
    const barColor =
      riskPct >= 75 ? "bg-red-500" : riskPct >= 40 ? "bg-yellow-500" : "bg-green-500";
    const badgeColor =
      riskPct >= 75
        ? "bg-red-100 text-red-800 border-red-200"
        : riskPct >= 40
        ? "bg-yellow-100 text-yellow-800 border-yellow-200"
        : "bg-green-100 text-green-800 border-green-200";

    const isImpactHigh = (msg.impact || "").toLowerCase().includes("high");
    const isLikelyHigh = (msg.likelihood || "").toLowerCase().includes("high");
    const fallbackJurisdiction = userProfile?.defaultJurisdiction || "applicable";

    return (
      <div className="flex flex-col gap-4 sm:gap-6 w-full font-sans min-w-0">
        <div className="flex flex-wrap gap-2 border-b border-gray-100 pb-3 sm:pb-4">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-gray-200 text-gray-600 px-2.5 py-1.5 text-[10px] font-bold tracking-wide break-words max-w-full">
            <Users className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="line-clamp-2">{msg.metadata_parties || "Unknown Parties"}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-50 border border-gray-200 text-gray-600 px-2.5 py-1.5 text-[10px] font-bold tracking-wide break-words max-w-full">
            <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="line-clamp-2">
              {msg.metadata_jurisdiction || userProfile?.defaultJurisdiction || "Local Jurisdiction"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-50 border border-gray-200 text-gray-600 px-2.5 py-1.5 text-[10px] font-bold tracking-wide break-words max-w-full">
            <BookOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="line-clamp-2">
              {msg.metadata_governing_law || "Standard Contract Law"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="sm:col-span-2 bg-slate-50 border border-gray-200 p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden min-w-0">
            <Activity className="absolute -right-4 -bottom-4 w-24 h-24 sm:w-32 sm:h-32 text-gray-200/50" />
            <div className="relative z-10 flex justify-between items-end gap-3 mb-3 sm:mb-4">
              <div className="min-w-0">
                <h4 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-2 flex items-center gap-1.5">
                  <ShieldAlert
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                      riskPct >= 75 ? "text-red-500" : "text-blue-500"
                    }`}
                  />
                  Multi-Agent Risk Analysis
                </h4>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <div
                    className={`inline-flex items-center px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest border ${badgeColor}`}
                  >
                    {msg.risk_level || "UNKNOWN"} SEVERITY
                  </div>
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest">
                    <BrainCircuit className="w-3 h-3 shrink-0" /> XAI Conf: {msg.confidence_score || 0}%
                  </div>
                </div>
              </div>
              <span className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tighter shrink-0">
                {riskPct}%
              </span>
            </div>

            <div className="relative z-10 w-full bg-gray-200 h-2.5 overflow-hidden shadow-inner">
              <div
                className={`${barColor} h-full transition-all duration-1000 ease-out`}
                style={{ width: `${riskPct}%` }}
              />
            </div>

            <div className="relative z-10 mt-3 sm:mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-gray-200 pt-3">
              <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-gray-500">
                {(msg.exposure_type || "").toLowerCase().includes("financial") ? (
                  <AlertTriangle className="w-3 h-3 text-red-500 shrink-0" />
                ) : (
                  <ShieldCheck className="w-3 h-3 text-green-500 shrink-0" />
                )}
                Financial Agent
              </div>
              <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-gray-500">
                {(msg.exposure_type || "").toLowerCase().includes("termin") ? (
                  <ShieldOff className="w-3 h-3 text-red-500 shrink-0" />
                ) : (
                  <ShieldCheck className="w-3 h-3 text-green-500 shrink-0" />
                )}
                Termination Agent
              </div>
              <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-gray-500">
                {(msg.exposure_type || "").toLowerCase().includes("compli") ? (
                  <AlertTriangle className="w-3 h-3 text-yellow-500 shrink-0" />
                ) : (
                  <ShieldCheck className="w-3 h-3 text-green-500 shrink-0" />
                )}
                Compliance Agent
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border border-gray-200 p-4 flex flex-col items-center justify-center min-w-0">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-600 mb-3 text-center w-full border-b border-gray-200 pb-2">
              Risk Matrix
            </h4>
            <div className="grid grid-cols-2 gap-1 w-24 h-16 relative">
              <div
                className={`transition-all ${
                  isImpactHigh && isLikelyHigh
                    ? "bg-red-500 shadow-inner scale-110 z-10"
                    : "bg-red-100 opacity-50"
                }`}
              />
              <div
                className={`transition-all ${
                  isImpactHigh && !isLikelyHigh
                    ? "bg-orange-500 shadow-inner scale-110 z-10"
                    : "bg-orange-100 opacity-50"
                }`}
              />
              <div
                className={`transition-all ${
                  !isImpactHigh && isLikelyHigh
                    ? "bg-yellow-500 shadow-inner scale-110 z-10"
                    : "bg-yellow-100 opacity-50"
                }`}
              />
              <div
                className={`transition-all ${
                  !isImpactHigh && !isLikelyHigh
                    ? "bg-green-500 shadow-inner scale-110 z-10"
                    : "bg-green-100 opacity-50"
                }`}
              />
            </div>
            <div className="flex justify-between gap-2 w-full mt-3 text-[9px] font-bold uppercase text-gray-500">
              <span className="truncate">Likely: {msg.likelihood || "Medium"}</span>
              <span className="truncate">Impact: {msg.impact || "Medium"}</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-blue-200 overflow-hidden shadow-sm min-w-0">
          <div className="bg-blue-50 px-3 sm:px-4 py-2.5 border-b border-blue-100 flex items-center gap-2">
            <Network className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-blue-800">
              Explainable AI (XAI) Diagnosis
            </span>
          </div>
          <div className="p-3.5 sm:p-4 text-xs sm:text-[14px] text-gray-800 leading-relaxed whitespace-pre-wrap break-words">
            {msg.xai_analysis || msg.content}
          </div>
        </div>

        {(msg.original_text || msg.safe_alternative) && (
          <RedlineClauseBox
            originalText={msg.original_text}
            safeAlternative={msg.safe_alternative}
            isCopied={copiedId === msg.id}
            onCopyClean={(text) => handleCopy(text, msg.id)}
          />
        )}

        {msg.strategic_action_plan && (
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 p-4 sm:p-5 shadow-sm min-w-0">
            <h4 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-indigo-800 flex items-center gap-2 mb-2.5">
              <Lightbulb className="w-4 h-4 text-indigo-600 shrink-0" /> Strategic Action Plan &amp; Next Steps
            </h4>
            <div className="text-xs sm:text-[13px] text-indigo-950 font-medium leading-relaxed whitespace-pre-wrap mb-4 sm:mb-5 break-words">
              {msg.strategic_action_plan}
            </div>

            <div className="border-t border-indigo-100 pt-3.5 mt-2">
              <h5 className="text-[9px] font-bold uppercase tracking-widest text-indigo-400 mb-2.5">
                Execute Strategic Actions:
              </h5>
              <div className="flex flex-col sm:flex-row flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    runAnalysis(
                      `Draft a professional but firm counter-proposal email to opposing counsel regarding the risky clause we just analyzed. Use the safe alternative provided.`,
                      true
                    )
                  }
                  className="min-h-[40px] flex items-center gap-1.5 bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white px-3 py-2 text-[10px] sm:text-[11px] font-bold transition-all shadow-sm justify-center sm:justify-start cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" /> Generate Counter-Proposal Email
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runAnalysis(
                      `Run a predictive precedent analysis on this clause. Under the contract's stated governing law (or ${fallbackJurisdiction} law if unspecified), what is the most likely legal outcome if this exact clause goes to court?`,
                      true
                    )
                  }
                  className="min-h-[40px] flex items-center gap-1.5 bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white px-3 py-2 text-[10px] sm:text-[11px] font-bold transition-all shadow-sm justify-center sm:justify-start cursor-pointer"
                >
                  <History className="w-3.5 h-3.5 shrink-0" /> Predict Precedent Outcomes
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runAnalysis(
                      `Analyze secondary liabilities. Does this clause trigger hidden risks or nullify any other standard protections in a typical commercial contract?`,
                      true
                    )
                  }
                  className="min-h-[40px] flex items-center gap-1.5 bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white px-3 py-2 text-[10px] sm:text-[11px] font-bold transition-all shadow-sm justify-center sm:justify-start cursor-pointer"
                >
                  <Microscope className="w-3.5 h-3.5 shrink-0" /> Assess Secondary Liabilities
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const currentDocData = safeDocs.find((d) => d.filename === activeDoc);
  const isProcessing = Boolean(
    currentDocData && (currentDocData.status !== "COMPLETED" || currentDocData.is_ready === false)
  );
  const hasExportableContent = messages.some(
    (m) => m.role === "assistant" && m.content && m.content.trim().length > 0
  );

  return (
    <div className="h-[calc(100dvh-64px)] w-full p-2 sm:p-4 flex flex-col gap-2 sm:gap-3 bg-[#F4F4F6] overflow-hidden min-w-0">
      {/* Mobile / Tablet Pane Switcher & Document Selector */}
      <div className="lg:hidden flex flex-col gap-2 shrink-0 print:hidden relative z-20 min-w-0">
        <div className="grid grid-cols-2 bg-[#FFFFFF] border border-[#D1D1D6]">
          <button
            type="button"
            onClick={() => setMobileTab("analysis")}
            className={`min-h-[44px] py-2.5 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              mobileTab === "analysis"
                ? "bg-[#000000] text-[#FFFFFF]"
                : "text-[#666666] hover:text-[#000000]"
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5 shrink-0" /> AMALDA Engine
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("document")}
            className={`min-h-[44px] py-2.5 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 border-l border-[#D1D1D6] transition-colors cursor-pointer ${
              mobileTab === "document"
                ? "bg-[#000000] text-[#FFFFFF]"
                : "text-[#666666] hover:text-[#000000]"
            }`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" /> Document {activeDoc ? `(P.${targetPage})` : ""}
          </button>
        </div>

        <DocumentSelector
          docs={safeDocs}
          value={activeDoc}
          onChange={handleSelectDocument}
          disabled={isAnalyzing}
          className="w-full"
        />
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-3 sm:gap-4 overflow-hidden min-w-0">
        {/* LEFT PANE: Universal Document Viewer */}
        <div
          className={`${
            mobileTab === "document" ? "flex" : "hidden"
          } lg:flex w-full h-full lg:w-1/2 flex-col bg-white border border-gray-200 shadow-sm overflow-hidden relative print:hidden min-h-0 min-w-0`}
        >
          <div className="hidden lg:flex p-3 border-b border-gray-100 bg-white items-center justify-between gap-3 relative z-20 shrink-0">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-gray-800 shrink-0">
              Active Document
            </h2>
            <DocumentSelector
              docs={safeDocs}
              value={activeDoc}
              onChange={handleSelectDocument}
              disabled={isAnalyzing}
              className="w-64 max-w-[65%]"
            />
          </div>

          <div className="flex-1 relative bg-[#525659] overflow-hidden min-h-0">
            {!activeDoc ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-[#F4F4F6]">
                <FileText className="w-10 h-10 text-gray-300 mb-3" />
                <p className="text-sm font-bold text-gray-800">No Document Selected</p>
                <p className="text-xs text-gray-500 mt-1">Choose a document above to inspect it.</p>
              </div>
            ) : isLoadingPdf ? (
              <div className="absolute inset-0 bg-[#EBEBEF] p-6 sm:p-10 flex items-center justify-center">
                <div className="w-full max-w-md h-full max-h-[540px] bg-[#FFFFFF] border border-[#D1D1D6] p-6 sm:p-8 flex flex-col gap-4">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-11/12" />
                  <Skeleton className="h-3 w-5/6" />
                  <div className="pt-4 space-y-2.5">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-4/5" />
                  </div>
                </div>
              </div>
            ) : pdfBlobUrl ? (
              isDesktopViewport || mobileTab === "document" ? (
                <CustomDocumentViewer
                  fileUrl={pdfBlobUrl}
                  mimeType={fileMimeType}
                  filename={activeDoc}
                  extractedPages={extractedPages}
                  targetPage={targetPage}
                  highlightText={highlightText}
                  citationPulseId={citationPulseId}
                />
              ) : null
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-red-50">
                <AlertTriangle className="w-10 h-10 text-red-500 mb-3" />
                <p className="text-sm font-bold text-red-700">Failed to Load Document</p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Multi-Agent Chat & Audit */}
        <div
          className={`${
            mobileTab === "analysis" ? "flex" : "hidden"
          } lg:flex w-full h-full lg:w-1/2 flex-col bg-white border border-gray-200 shadow-sm overflow-hidden print:flex print:w-full print:border-none print:shadow-none min-h-0 min-w-0`}
        >
          <div className="px-3 sm:px-5 py-2.5 sm:py-3 border-b border-gray-100 bg-white flex items-center justify-between gap-2 shrink-0 print:hidden">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-7 w-7 bg-black flex items-center justify-center shrink-0">
                <BrainCircuit className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-xs sm:text-sm font-bold text-gray-900 tracking-tight truncate">
                  AMALDA Engine
                </h2>
                <p className="text-[8px] sm:text-[9px] text-gray-500 font-bold uppercase tracking-widest hidden sm:block">
                  Multi-Agent RAG Pipeline
                </p>
              </div>
            </div>
            {hasExportableContent && !isLoadingHistory && (
              <button
                type="button"
                onClick={handleExportReport}
                disabled={isAnalyzing || isExporting}
                className="min-h-[36px] flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-gray-800 hover:text-white hover:bg-black border border-gray-300 hover:border-black bg-gray-50 px-2.5 py-1.5 transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
              >
                {isExporting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>{isExporting ? "Preparing..." : "Export"}</span>
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6 space-y-4 sm:space-y-6 bg-[#F4F4F6]/50 print:bg-white print:p-0 min-h-0">
            {isLoadingHistory ? (
              <div className="min-h-full flex flex-col justify-center max-w-md mx-auto w-full py-4 print:hidden">
                <div className="bg-white border border-gray-200 p-6 sm:p-8 shadow-sm space-y-4">
                  <Skeleton className="h-4 w-3/4 mx-auto" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-5/6" />
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <Skeleton className="h-14 w-full border border-[#EBEBEF]" />
                    <Skeleton className="h-14 w-full border border-[#EBEBEF]" />
                    <Skeleton className="h-14 w-full border border-[#EBEBEF]" />
                  </div>
                </div>
              </div>
            ) : messages.length === 0 ? (
              <div className="min-h-full flex flex-col justify-center max-w-md mx-auto w-full py-4 print:hidden">
                <div className="bg-white border border-gray-200 p-5 sm:p-8 shadow-sm text-center">
                  <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 bg-blue-50 flex items-center justify-center mb-4 sm:mb-6">
                    <ShieldAlert className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
                  </div>
                  <h2 className="text-base sm:text-xl font-bold text-gray-900 tracking-tight mb-2">
                    Adaptive Multi-Agent Audit
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 leading-relaxed mb-6">
                    AMALDA utilizes specialized RAG agents and Explainable AI (XAI) to extract
                    hidden liabilities, analyze compliance, and propose actionable revisions.
                  </p>
                  <button
                    type="button"
                    disabled={!activeDoc || isAnalyzing}
                    onClick={() => runAnalysis("Run Full Risk Audit")}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2.5 bg-black hover:bg-gray-800 disabled:opacity-50 text-white px-4 py-3.5 text-xs sm:text-sm font-bold transition-all shadow-sm cursor-pointer"
                  >
                    <Search className="w-4 h-4 shrink-0" /> Run Full Contract Audit
                  </button>
                  <div className="mt-4 flex flex-col gap-2">
                    <button
                      type="button"
                      disabled={!activeDoc || isAnalyzing}
                      onClick={() => runAnalysis(AUDIT_PROMPTS[1])}
                      className="min-h-[36px] text-xs font-bold text-gray-500 hover:text-black disabled:opacity-50 py-1 transition-colors cursor-pointer"
                    >
                      {AUDIT_PROMPTS[1]}
                    </button>
                    <button
                      type="button"
                      disabled={!activeDoc || isAnalyzing}
                      onClick={() => runAnalysis(AUDIT_PROMPTS[2])}
                      className="min-h-[36px] text-xs font-bold text-gray-500 hover:text-black disabled:opacity-50 py-1 transition-colors cursor-pointer"
                    >
                      {AUDIT_PROMPTS[2]}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6 sm:space-y-8 pb-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="w-full animate-in fade-in slide-in-from-bottom-2 duration-300"
                  >
                    {msg.role === "user" ? (
                      <div className="flex justify-end w-full pl-6 sm:pl-10 mb-2 print:hidden">
                        <div className="bg-[#1E293B] text-white px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm shadow-sm flex items-start gap-2 max-w-full">
                          <Activity className="w-4 h-4 opacity-50 shrink-0 mt-0.5" />
                          <span className="break-words whitespace-pre-wrap">{msg.content}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-start w-full print:w-full min-w-0">
                        <div className="w-full min-w-0">
                          {msg.isStreaming && !msg.content && (
                            <AgentProgressStepper
                              stages={msg.isRiskReport ? RISK_AUDIT_STAGES : DEEP_DIVE_STAGES}
                              activeIndex={msg.activeStepIndex ?? 0}
                              isRiskAudit={Boolean(msg.isRiskReport)}
                            />
                          )}

                          {msg.content && (
                            <div className="bg-white border border-gray-200 shadow-sm overflow-hidden mt-1 print:border-none print:shadow-none min-w-0">
                              <div className="bg-slate-50 border-b border-gray-100 px-3 sm:px-5 py-2.5 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <Target className="w-4 h-4 text-blue-600 shrink-0" />
                                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-gray-700">
                                    {msg.isRiskReport ? "Audit Finding" : "Deep Dive Analysis"}
                                  </span>
                                </div>
                              </div>

                              <div className="p-3.5 sm:p-6 min-w-0">
                                {msg.isRiskReport ? (
                                  renderVisualMetrics(msg)
                                ) : (
                                  <RichMarkdown content={msg.content} />
                                )}
                              </div>

                              {msg.sources && msg.sources.length > 0 && (
                                <div className="bg-[#FAFAFB] border-t border-[#E4E4E7] p-3 sm:p-4 min-w-0">
                                  <div className="flex items-center justify-between gap-2 mb-2.5">
                                    <h3 className="text-[10px] font-semibold uppercase tracking-wider text-[#71717A] flex items-center gap-1.5">
                                      <FileSearch className="w-3.5 h-3.5 shrink-0" /> Source Citations
                                    </h3>
                                    <span className="text-[10px] text-[#8E8E93] hidden sm:inline">
                                      Click to jump &amp; highlight in viewer
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {groupCitationsByPage(msg.sources).map((group) => (
                                      <button
                                        key={group.pageNumber}
                                        type="button"
                                        title={
                                          group.snippets[0]
                                            ? `Jump to Page ${group.pageNumber}: "${group.snippets[0].slice(0, 120)}..."`
                                            : `Jump to Page ${group.pageNumber}`
                                        }
                                        onClick={() => handleGroupedCitationClick(msg.id, group)}
                                        className="min-h-[36px] inline-flex items-center gap-2 bg-[#FFFFFF] border border-[#D4D4D8] hover:border-[#0A0A0C] hover:bg-[#0A0A0C] hover:text-[#FFFFFF] text-[#18181B] px-3 py-1.5 text-xs font-medium transition-colors shadow-2xs group cursor-pointer"
                                      >
                                        <span>Page {group.pageNumber}</span>
                                        {group.count > 1 && (
                                          <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#F4F4F6] text-[#52525B] group-hover:bg-[#27272A] group-hover:text-[#E4E4E7]">
                                            {group.count} refs
                                          </span>
                                        )}
                                        <ChevronRight className="w-3 h-3 text-[#A1A1AA] group-hover:text-[#FFFFFF] shrink-0" />
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <QueryComposer
            activeDoc={activeDoc}
            isProcessing={isProcessing}
            isAnalyzing={isAnalyzing}
            isLoadingHistory={isLoadingHistory}
            onSubmitQuery={handleComposerSubmit}
          />
        </div>
      </div>
    </div>
  );
}
