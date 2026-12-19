"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  FileText,
  Upload,
  LayoutDashboard,
  ShieldAlert,
  Settings,
  CornerDownLeft,
  Sparkles,
  FolderOpen,
} from "lucide-react";
import type { DocumentData } from "@/components/TopHeader";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  documents: DocumentData[];
}

interface PaletteItem {
  id: string;
  section: "Quick Actions" | "Contracts" | "Navigation";
  label: string;
  subtitle: string;
  badge?: string;
  status?: "ready" | "processing" | "failed";
  keywords: string;
  icon: "upload" | "audit" | "doc" | "overview" | "documents" | "analyze" | "settings";
  onSelect: () => void;
}

function getFileExtension(filename: string): string {
  const parts = filename.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : "FILE";
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRegExp(trimmed)})`, "gi"));
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark key={idx} className="bg-[#0A0A0C] text-[#FFFFFF] px-0.5 font-semibold">
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  );
}

function ItemIcon({ type, isActive }: { type: PaletteItem["icon"]; isActive: boolean }) {
  const cls = `w-4 h-4 shrink-0 ${isActive ? "text-[#0A0A0C]" : "text-[#71717A]"}`;
  switch (type) {
    case "upload":
      return <Upload className={cls} />;
    case "audit":
      return <Sparkles className={cls} />;
    case "overview":
      return <LayoutDashboard className={cls} />;
    case "documents":
      return <FolderOpen className={cls} />;
    case "analyze":
      return <ShieldAlert className={cls} />;
    case "settings":
      return <Settings className={cls} />;
    default:
      return <FileText className={cls} />;
  }
}

export default function CommandPalette({
  isOpen,
  onClose,
  documents,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const closeAndReset = useCallback(() => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  }, [onClose]);

  const navigate = useCallback(
    (href: string) => {
      closeAndReset();
      router.push(href);
    },
    [closeAndReset, router]
  );

  // Focus input and lock background scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 20);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen]);

  const sortedDocs = useMemo(() => {
    const safe = Array.isArray(documents) ? documents : [];
    return [...safe]
      .filter((d) => Boolean(d.filename || d.id))
      .sort((a, b) => {
        const aTime = Date.parse(a.created_at || a.uploaded_at || "") || 0;
        const bTime = Date.parse(b.created_at || b.uploaded_at || "") || 0;
        return bTime - aTime;
      });
  }, [documents]);

  const latestReadyDoc = useMemo(
    () => sortedDocs.find((d) => d.status === "COMPLETED" && d.filename),
    [sortedDocs]
  );

  const allItems = useMemo<PaletteItem[]>(() => {
    const items: PaletteItem[] = [];

    // 1. Quick Actions
    items.push({
      id: "action-upload",
      section: "Quick Actions",
      label: "Upload Document",
      subtitle: "Add a PDF, Word, Excel, PowerPoint, text, or scanned image",
      keywords: "upload add new file contract pdf docx image scan",
      icon: "upload",
      onSelect: () => navigate("/upload"),
    });

    if (latestReadyDoc?.filename) {
      const latestName = latestReadyDoc.filename;
      items.push({
        id: "action-audit-latest",
        section: "Quick Actions",
        label: "Open Latest Contract for Audit",
        subtitle: latestName,
        badge: getFileExtension(latestName),
        keywords: `run audit latest contract risk analysis ${latestName}`,
        icon: "audit",
        onSelect: () => navigate(`/analyze?doc=${encodeURIComponent(latestName)}`),
      });
    }

    // 2. Contracts
    const q = query.trim().toLowerCase();
    const matchedDocs = q
      ? sortedDocs.filter((doc) => {
          const name = (doc.filename || doc.id || "").toLowerCase();
          const ext = getFileExtension(name).toLowerCase();
          const statusWords =
            doc.status === "COMPLETED"
              ? "ready verified completed"
              : doc.status === "FAILED"
              ? "failed error"
              : "processing pending analyzing";
          return name.includes(q) || ext.includes(q) || statusWords.includes(q);
        })
      : sortedDocs.slice(0, 5);

    for (const doc of matchedDocs.slice(0, 8)) {
      const name = doc.filename || doc.id || "Document";
      const isReady = doc.status === "COMPLETED";
      const isFailed = doc.status === "FAILED";
      const status: PaletteItem["status"] = isReady
        ? "ready"
        : isFailed
        ? "failed"
        : "processing";

      items.push({
        id: `doc-${name}`,
        section: "Contracts",
        label: name,
        subtitle: isReady
          ? "Ready · Open in Risk Analysis"
          : isFailed
          ? "Failed · Inspect in Documents"
          : "Processing · View status",
        badge: getFileExtension(name),
        status,
        keywords: `${name} ${getFileExtension(name)} ${status}`,
        icon: "doc",
        onSelect: () =>
          navigate(
            isReady
              ? `/analyze?doc=${encodeURIComponent(name)}`
              : `/documents?search=${encodeURIComponent(name)}`
          ),
      });
    }

    // 3. Navigation
    items.push(
      {
        id: "nav-overview",
        section: "Navigation",
        label: "Overview",
        subtitle: "Workspace summary and recent activity",
        keywords: "overview dashboard home metrics summary",
        icon: "overview",
        onSelect: () => navigate("/dashboard"),
      },
      {
        id: "nav-documents",
        section: "Navigation",
        label: "Documents",
        subtitle: `Browse all ${sortedDocs.length} uploaded files`,
        keywords: "documents library files vault repository",
        icon: "documents",
        onSelect: () => navigate("/documents"),
      },
      {
        id: "nav-analyze",
        section: "Navigation",
        label: "Risk Analysis",
        subtitle: "Inspect contracts and run multi-agent audits",
        keywords: "risk analysis audit redline clauses viewer",
        icon: "analyze",
        onSelect: () => navigate("/analyze"),
      },
      {
        id: "nav-settings",
        section: "Navigation",
        label: "Settings",
        subtitle: "Profile, governing law, and review preferences",
        keywords: "settings profile jurisdiction law firm preferences account",
        icon: "settings",
        onSelect: () => navigate("/settings"),
      }
    );

    if (!q) return items;

    return items.filter(
      (item) =>
        item.section === "Contracts" ||
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [latestReadyDoc, navigate, query, sortedDocs]);

  const clampedIndex =
    allItems.length > 0 ? Math.min(activeIndex, allItems.length - 1) : 0;

  // Keep active keyboard selection scrolled into view
  useEffect(() => {
    if (!isOpen) return;
    itemRefs.current[clampedIndex]?.scrollIntoView({ block: "nearest" });
  }, [clampedIndex, isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeAndReset();
      return;
    }

    if (allItems.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % allItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + allItems.length) % allItems.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      allItems[clampedIndex]?.onSelect();
    }
  };

  if (!isOpen) return null;

  // Group items preserving flat index for keyboard navigation
  const sections: PaletteItem["section"][] = ["Quick Actions", "Contracts", "Navigation"];
  let runningIdx = 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={closeAndReset}
      className="fixed inset-0 z-[90] w-full h-[100dvh] bg-[#0A0A0C]/65 flex items-start justify-center p-3 sm:p-6 pt-4 sm:pt-[12vh] overscroll-contain"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-[#FFFFFF] border border-[#0A0A0C] shadow-2xl overflow-hidden flex flex-col max-h-[82dvh] sm:max-h-[78dvh]"
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-3 sm:py-3.5 border-b border-[#E4E4E7] bg-[#FFFFFF] shrink-0">
          <Search className="w-4 h-4 text-[#71717A] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search contracts, formats, or actions..."
            aria-label="Search contracts, formats, or actions"
            autoComplete="off"
            className="flex-1 min-w-0 bg-transparent text-[16px] sm:text-sm text-[#0A0A0C] placeholder:text-[#A1A1AA] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="p-1.5 text-[#71717A] hover:text-[#0A0A0C] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={closeAndReset}
            aria-label="Close command palette"
            className="px-2 py-1 text-[10px] font-mono text-[#71717A] hover:text-[#0A0A0C] border border-[#E4E4E7] bg-[#FAFAFB] cursor-pointer shrink-0"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto overscroll-contain py-2 min-h-0">
          {allItems.length === 0 ? (
            <div className="px-5 sm:px-6 py-10 text-center">
              <p className="text-sm font-semibold text-[#0A0A0C] break-words">
                No matches for &quot;{query.trim()}&quot;
              </p>
              <p className="text-xs text-[#71717A] mt-1 mb-4">
                Try searching by contract name, file type (PDF, DOCX, TIFF), or page name.
              </p>
              <button
                type="button"
                onClick={() => navigate("/upload")}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A0A0C] text-[#FFFFFF] text-xs font-medium hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload a new contract</span>
              </button>
            </div>
          ) : (
            sections.map((sectionName) => {
              const sectionItems = allItems.filter((item) => item.section === sectionName);
              if (sectionItems.length === 0) return null;

              return (
                <div key={sectionName} className="mb-2 last:mb-0">
                  <div className="px-3.5 sm:px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
                    {sectionName}
                  </div>
                  <div>
                    {sectionItems.map((item) => {
                      const flatIndex = runningIdx++;
                      const isActive = flatIndex === clampedIndex;

                      return (
                        <button
                          key={item.id}
                          ref={(el) => {
                            itemRefs.current[flatIndex] = el;
                          }}
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIndex)}
                          onClick={item.onSelect}
                          className={`w-full min-h-[48px] px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                            isActive ? "bg-[#F4F4F6]" : "bg-[#FFFFFF] hover:bg-[#FAFAFB]"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div
                              className={`h-8 w-8 flex items-center justify-center border shrink-0 ${
                                isActive
                                  ? "bg-[#FFFFFF] border-[#D4D4D8]"
                                  : "bg-[#FAFAFB] border-[#EBEBEF]"
                              }`}
                            >
                              <ItemIcon type={item.icon} isActive={isActive} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 min-w-0">
                                {item.status && (
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                      item.status === "ready"
                                        ? "bg-[#10B981]"
                                        : item.status === "failed"
                                        ? "bg-[#DC2626]"
                                        : "bg-[#3B82F6] animate-pulse"
                                    }`}
                                  />
                                )}
                                <p className="text-xs sm:text-[13px] font-semibold text-[#0A0A0C] truncate">
                                  <HighlightMatch text={item.label} query={query} />
                                </p>
                              </div>
                              <p className="text-[11px] text-[#71717A] truncate mt-0.5">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {item.badge && (
                              <span className="px-1.5 py-0.5 bg-[#F4F4F6] border border-[#E4E4E7] text-[10px] font-mono font-semibold text-[#52525B]">
                                {item.badge}
                              </span>
                            )}
                            {isActive && (
                              <CornerDownLeft className="w-3.5 h-3.5 text-[#0A0A0C] shrink-0" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Keyboard Hints Footer */}
        <div className="hidden sm:flex items-center justify-between px-4 py-2.5 bg-[#FAFAFB] border-t border-[#E4E4E7] text-[11px] text-[#71717A] shrink-0">
          <div className="flex items-center gap-4">
            <span>
              <kbd className="font-mono px-1 py-0.5 bg-[#FFFFFF] border border-[#E4E4E7] text-[10px] text-[#0A0A0C]">
                ↑↓
              </kbd>{" "}
              Navigate
            </span>
            <span>
              <kbd className="font-mono px-1 py-0.5 bg-[#FFFFFF] border border-[#E4E4E7] text-[10px] text-[#0A0A0C]">
                ↵
              </kbd>{" "}
              Open
            </span>
            <span>
              <kbd className="font-mono px-1 py-0.5 bg-[#FFFFFF] border border-[#E4E4E7] text-[10px] text-[#0A0A0C]">
                Esc
              </kbd>{" "}
              Close
            </span>
          </div>
          <span className="font-medium text-[#52525B]">AMALDA Command</span>
        </div>
      </div>
    </div>
  );
}
