"use client";

import { useState, useRef, useEffect, Fragment } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  FileText,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useNetworkProfile } from "@/hooks/useNetworkProfile";
import { Skeleton } from "@/components/Skeleton";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export interface ExtractedPage {
  pageNumber: number;
  text: string;
}

interface CustomDocumentViewerProps {
  fileUrl: string | null;
  mimeType?: string;
  filename?: string;
  extractedPages?: ExtractedPage[];
  targetPage: number;
  highlightText?: string;
  citationPulseId?: number;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildHighlightRegex(highlight?: string): RegExp | null {
  if (!highlight || !highlight.trim()) return null;
  const cleaned = highlight.replace(/\s+/g, " ").trim();
  const words = cleaned.split(" ").filter(Boolean);

  const patterns: string[] = [];

  if (words.length >= 4) {
    patterns.push(escapeRegex(words.slice(0, 4).join(" ")));
  }
  if (words.length >= 3) {
    patterns.push(escapeRegex(words.slice(0, 3).join(" ")));
    if (words.length >= 6) {
      patterns.push(escapeRegex(words.slice(3, 6).join(" ")));
    }
  }
  if (words.length >= 2) {
    patterns.push(escapeRegex(words.slice(0, 2).join(" ")));
    if (words.length >= 4) {
      patterns.push(escapeRegex(words.slice(2, 4).join(" ")));
    }
  } else if (cleaned.length >= 4) {
    patterns.push(escapeRegex(cleaned));
  }

  if (patterns.length === 0) return null;
  return new RegExp(`(${patterns.join("|")})`, "gi");
}

function renderHighlightedText(text: string, highlight?: string, isPulsing?: boolean) {
  const regex = buildHighlightRegex(highlight);
  if (!regex) return text;

  const parts = text.split(regex);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark
        key={idx}
        data-amalda-highlight="true"
        className={`bg-[#FEF08A] text-[#0A0A0C] px-1 py-0.5 font-semibold transition-all duration-500 ${
          isPulsing ? "ring-2 ring-[#F59E0B] bg-[#FDE047]" : ""
        }`}
      >
        {part}
      </mark>
    ) : (
      <Fragment key={idx}>{part}</Fragment>
    )
  );
}

interface LazyPdfPageProps {
  pageNum: number;
  renderedWidth: number;
  devicePixelRatio: number;
  isPulsing: boolean;
  forceMount: boolean;
  rootMargin: string;
  scrollRoot: HTMLDivElement | null;
  textRenderer: (textItem: { str: string }, pageIndex: number) => string;
  registerRef: (el: HTMLDivElement | null) => void;
}

function LazyPdfPage({
  pageNum,
  renderedWidth,
  devicePixelRatio,
  isPulsing,
  forceMount,
  rootMargin,
  scrollRoot,
  textRenderer,
  registerRef,
}: LazyPdfPageProps) {
  const [hasEntered, setHasEntered] = useState(pageNum <= 2 || forceMount);
  const localRef = useRef<HTMLDivElement | null>(null);

  const shouldRender = hasEntered || forceMount;
  const estimatedHeight = Math.round(renderedWidth * 1.294);

  useEffect(() => {
    if (shouldRender) return;
    const el = localRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const fallbackTimer = setTimeout(() => setHasEntered(true), 0);
      return () => clearTimeout(fallbackTimer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { root: scrollRoot, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldRender, scrollRoot, rootMargin]);

  return (
    <div
      ref={(el) => {
        localRef.current = el;
        registerRef(el);
      }}
      style={
        !shouldRender
          ? { width: `${renderedWidth}px`, height: `${estimatedHeight}px` }
          : undefined
      }
      className={`shadow-[0_4px_15px_rgba(0,0,0,0.45)] mb-3 sm:mb-5 bg-white relative transition-all duration-500 ${
        isPulsing ? "ring-4 ring-[#F59E0B]" : ""
      }`}
    >
      {shouldRender ? (
        <Page
          pageNumber={pageNum}
          renderTextLayer={true}
          renderAnnotationLayer={true}
          devicePixelRatio={devicePixelRatio}
          customTextRenderer={(textItem) =>
            textRenderer(textItem as { str: string }, pageNum - 1)
          }
          width={renderedWidth}
          className="bg-white"
          loading={
            <div
              style={{ width: `${renderedWidth}px`, height: `${estimatedHeight}px` }}
              className="p-6 sm:p-8 bg-white flex flex-col gap-4"
            >
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-11/12" />
              <Skeleton className="h-3 w-4/5" />
            </div>
          }
        />
      ) : (
        <div className="w-full h-full p-6 sm:p-8 bg-white flex flex-col justify-between">
          <div className="space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#999999]">
            Page {pageNum}
          </span>
        </div>
      )}
    </div>
  );
}

export default function CustomDocumentViewer({
  fileUrl,
  mimeType = "application/pdf",
  filename = "document",
  extractedPages = [],
  targetPage,
  highlightText,
  citationPulseId = 0,
}: CustomDocumentViewerProps) {
  const { pdfDpr, isConstrained } = useNetworkProfile();
  const [numPages, setNumPages] = useState<number | null>(null);
  const [scrolledPage, setScrolledPage] = useState<number>(targetPage || 1);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);
  const [pulsingPage, setPulsingPage] = useState<number | null>(null);
  const [scrollRootEl, setScrollRootEl] = useState<HTMLDivElement | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  const pageRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const isPdf = mimeType === "application/pdf";
  const isBrowserImage =
    mimeType === "image/png" || mimeType === "image/jpeg" || mimeType === "image/webp";

  useEffect(() => {
    const checkViewport = () => setIsMobileViewport(window.innerWidth < 768);
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const initTimer = setTimeout(() => setScrollRootEl(el), 0);

    const updateWidth = () => {
      if (el.clientWidth <= 0) return;
      const horizontalPadding = window.innerWidth < 640 ? 16 : 32;
      const nextWidth = Math.max(240, Math.floor(el.clientWidth - horizontalPadding));
      setContainerWidth(nextWidth);
    };

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);

    return () => {
      clearTimeout(initTimer);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!targetPage) return;

    let clearPulseTimer: ReturnType<typeof setTimeout> | null = null;

    if (isMobileViewport && isPdf) {
      const mobileTimer = setTimeout(() => {
        setScrolledPage(targetPage);
        if (citationPulseId > 0) {
          setPulsingPage(targetPage);
          clearPulseTimer = setTimeout(() => setPulsingPage(null), 1800);
        }
      }, 0);

      return () => {
        clearTimeout(mobileTimer);
        if (clearPulseTimer) clearTimeout(clearPulseTimer);
      };
    }

    const pageEl = pageRefs.current[targetPage];
    if (!pageEl) return;

    const scrollTimer = setTimeout(() => {
      setScrolledPage(targetPage);
      const markEl = pageEl.querySelector('mark[data-amalda-highlight="true"], mark');
      if (markEl) {
        markEl.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        pageEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }

      if (citationPulseId > 0) {
        setPulsingPage(targetPage);
        clearPulseTimer = setTimeout(() => setPulsingPage(null), 1800);
      }
    }, 120);

    return () => {
      clearTimeout(scrollTimer);
      if (clearPulseTimer) clearTimeout(clearPulseTimer);
    };
  }, [targetPage, highlightText, citationPulseId, isMobileViewport, isPdf]);

  const handleScroll = () => {
    if (isMobileViewport && isPdf) return;
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const scrollPosition = container.scrollTop + container.clientHeight / 2;
    const totalCount = isPdf ? numPages || 1 : extractedPages.length || 1;

    let activePage = 1;
    for (let i = 1; i <= totalCount; i++) {
      const pageEl = pageRefs.current[i];
      if (pageEl && pageEl.offsetTop <= scrollPosition) {
        activePage = i;
      }
    }
    if (activePage !== scrolledPage) {
      setScrolledPage(activePage);
    }
  };

  if (!fileUrl) return null;

  const pdfHighlightRegex = buildHighlightRegex(highlightText);

  const textRenderer = (textItem: { str: string }, pageIndex: number) => {
    if (pdfHighlightRegex && targetPage === pageIndex + 1) {
      if (pdfHighlightRegex.test(textItem.str)) {
        pdfHighlightRegex.lastIndex = 0;
        return textItem.str.replace(
          pdfHighlightRegex,
          `<mark data-amalda-highlight="true" style="background-color: #fde047; color: #0a0a0c; padding: 2px 3px; box-shadow: 0 0 0 2px rgba(245,158,11,0.55); font-weight: 700;">$1</mark>`
        );
      }
    }
    return textItem.str;
  };

  const effectiveBaseWidth = containerWidth > 0 ? containerWidth : 300;
  const renderedWidth = Math.floor(effectiveBaseWidth * zoom);
  const totalDisplayPages = isPdf
    ? numPages || "-"
    : isBrowserImage
    ? 1
    : extractedPages.length || 1;
  const pdfObserverMargin = isConstrained ? "200px 0px" : "600px 0px";
  const safeMobilePage = numPages ? Math.min(Math.max(1, scrolledPage), numPages) : 1;

  return (
    <div className="absolute inset-0 flex flex-col bg-[#525659] w-full h-full overflow-hidden">
      {/* Universal Toolbar */}
      <div className="bg-[#323639] text-white py-2 px-2.5 sm:px-4 flex flex-wrap items-center justify-between gap-2 shadow-md z-10 shrink-0 border-b border-[#202124]">
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          {/* Page indicator (+ mobile Prev/Next controls for single-page PDF mode) */}
          <div className="flex items-center bg-[#171717] border border-[#404040] shrink-0">
            {isMobileViewport && isPdf && (
              <button
                type="button"
                aria-label="Previous page"
                disabled={safeMobilePage <= 1}
                onClick={() => setScrolledPage((p) => Math.max(1, p - 1))}
                className="p-1.5 text-gray-200 hover:bg-[#2A2D30] disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            )}
            <span className="px-2 sm:px-2.5 py-1 text-[10px] sm:text-[11px] font-mono text-gray-200 whitespace-nowrap tabular-nums">
              Page {scrolledPage} <span className="text-gray-500">/</span> {totalDisplayPages}
            </span>
            {isMobileViewport && isPdf && (
              <button
                type="button"
                aria-label="Next page"
                disabled={!numPages || safeMobilePage >= numPages}
                onClick={() => setScrolledPage((p) => Math.min(numPages || p, p + 1))}
                className="p-1.5 text-gray-200 hover:bg-[#2A2D30] disabled:opacity-35 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {(isPdf || isBrowserImage) && (
            <div className="flex items-center bg-[#171717] border border-[#404040] shrink-0">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.15).toFixed(2)))}
                className="p-1.5 text-gray-300 hover:text-white hover:bg-[#2A2D30] transition-colors cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Reset to fit width"
                onClick={() => setZoom(1)}
                className="px-1.5 sm:px-2 py-1 text-[10px] font-mono text-gray-200 hover:text-white border-x border-[#404040] tabular-nums cursor-pointer"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.15).toFixed(2)))}
                className="p-1.5 text-gray-300 hover:text-white hover:bg-[#2A2D30] transition-colors cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              {zoom !== 1 && (
                <button
                  type="button"
                  aria-label="Fit to width"
                  title="Fit to width"
                  onClick={() => setZoom(1)}
                  className="px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-gray-200 hover:text-white hover:bg-[#2A2D30] border-l border-[#404040] inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span className="hidden min-[380px]:inline">Fit</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {!isPdf && (
            <a
              href={fileUrl}
              download={filename}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#171717] hover:bg-[#2A2D30] border border-[#404040] text-[10px] font-bold uppercase tracking-widest text-gray-200 hover:text-white transition-colors"
            >
              <Download className="w-3 h-3 shrink-0" />
              <span>Original</span>
            </a>
          )}
          <span className="hidden sm:inline text-gray-400 font-bold tracking-widest text-[9px] uppercase truncate">
            AMALDA Secure Viewer
          </span>
        </div>
      </div>

      {/* Scrollable Viewport */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-auto overscroll-contain touch-pan-x touch-pan-y p-2 sm:p-4 bg-[#525659]"
      >
        {isPdf ? (
          <div className="w-max min-w-full flex flex-col items-center">
            <Document
              file={fileUrl}
              onLoadSuccess={({ numPages }) => setNumPages(numPages)}
              loading={
                <div className="w-full max-w-md bg-white border border-[#D1D1D6] p-6 sm:p-8 mt-6 space-y-4">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-11/12" />
                  <Skeleton className="h-3 w-4/5" />
                </div>
              }
            >
              {numPages &&
                (isMobileViewport ? (
                  /* Mobile: strictly 1 PDF canvas in RAM at a time */
                  <div
                    className={`shadow-[0_4px_15px_rgba(0,0,0,0.45)] mb-3 bg-white relative ${
                      pulsingPage === safeMobilePage ? "ring-4 ring-[#F59E0B]" : ""
                    }`}
                  >
                    <Page
                      key={`mobile_page_${safeMobilePage}`}
                      pageNumber={safeMobilePage}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      devicePixelRatio={1}
                      width={renderedWidth}
                      className="bg-white"
                      loading={
                        <div
                          style={{
                            width: `${renderedWidth}px`,
                            height: `${Math.round(renderedWidth * 1.294)}px`,
                          }}
                          className="p-6 bg-white flex flex-col gap-4"
                        >
                          <Skeleton className="h-5 w-1/2" />
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="h-3 w-5/6" />
                        </div>
                      }
                    />
                  </div>
                ) : (
                  /* Desktop: full continuous scroll with lazy page mounting */
                  Array.from(new Array(numPages), (_el, index) => {
                    const pageNum = index + 1;
                    return (
                      <LazyPdfPage
                        key={`page_${pageNum}`}
                        pageNum={pageNum}
                        renderedWidth={renderedWidth}
                        devicePixelRatio={pdfDpr}
                        isPulsing={pulsingPage === pageNum}
                        forceMount={Math.abs(pageNum - targetPage) <= 1}
                        rootMargin={pdfObserverMargin}
                        scrollRoot={scrollRootEl}
                        textRenderer={textRenderer}
                        registerRef={(el) => {
                          pageRefs.current[pageNum] = el;
                        }}
                      />
                    );
                  })
                ))}
            </Document>
          </div>
        ) : isBrowserImage ? (
          <div className="w-max min-w-full flex flex-col items-center py-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fileUrl}
              alt={filename}
              loading="lazy"
              decoding="async"
              style={{ width: `${renderedWidth}px`, maxWidth: "none" }}
              className={`bg-white shadow-[0_4px_15px_rgba(0,0,0,0.45)] h-auto transition-all duration-500 ${
                pulsingPage === 1 ? "ring-4 ring-[#F59E0B]" : ""
              }`}
            />
          </div>
        ) : (
          <div className="max-w-3xl mx-auto flex flex-col gap-4 pb-8">
            {extractedPages.length === 0 ? (
              <div className="bg-white p-6 sm:p-8 shadow-md text-center">
                <FileText className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                <p className="text-sm font-bold text-gray-900 break-words">{filename}</p>
                <p className="text-xs text-gray-500 mt-1 mb-4">
                  Text preview is still indexing or unavailable. You can download the original file
                  above.
                </p>
              </div>
            ) : (
              extractedPages.map((pg) => {
                const isPulsing = pulsingPage === pg.pageNumber;
                return (
                  <div
                    key={pg.pageNumber}
                    ref={(el) => {
                      pageRefs.current[pg.pageNumber] = el;
                    }}
                    className={`bg-white shadow-[0_4px_15px_rgba(0,0,0,0.35)] p-4 sm:p-8 text-gray-900 transition-all duration-500 ${
                      isPulsing ? "ring-4 ring-[#F59E0B]" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-gray-200 pb-2.5 mb-4">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 shrink-0">
                        Section / Page {pg.pageNumber}
                      </span>
                      <span className="text-[10px] font-mono text-gray-400 truncate max-w-[60%]">
                        {filename}
                      </span>
                    </div>
                    <div className="text-xs sm:text-[13.5px] leading-relaxed whitespace-pre-wrap break-words font-sans">
                      {renderHighlightedText(
                        pg.text,
                        targetPage === pg.pageNumber ? highlightText : undefined,
                        isPulsing
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
