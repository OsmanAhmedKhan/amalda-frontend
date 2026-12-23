"use client";

import { useState, useRef, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { Skeleton } from "@/components/Skeleton";

// Polyfill Promise.withResolvers for older tablet/desktop browsers
if (typeof Promise !== "undefined" && typeof Promise.withResolvers !== "function") {
  Promise.withResolvers = function <T>() {
    let resolve!: (value: T | PromiseLike<T>) => void;
    let reject!: (reason?: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  };
}

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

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

export interface DesktopPdfCanvasProps {
  fileUrl: string;
  numPages: number | null;
  renderedWidth: number;
  devicePixelRatio: number;
  pulsingPage: number | null;
  targetPage: number;
  pdfObserverMargin: string;
  scrollRootEl: HTMLDivElement | null;
  textRenderer: (textItem: { str: string }, pageIndex: number) => string;
  onLoadSuccess: (numPages: number) => void;
  onLoadError: () => void;
  registerPageRef: (pageNum: number, el: HTMLDivElement | null) => void;
}

export default function DesktopPdfCanvas({
  fileUrl,
  numPages,
  renderedWidth,
  devicePixelRatio,
  pulsingPage,
  targetPage,
  pdfObserverMargin,
  scrollRootEl,
  textRenderer,
  onLoadSuccess,
  onLoadError,
  registerPageRef,
}: DesktopPdfCanvasProps) {
  return (
    <div className="w-max min-w-full flex flex-col items-center">
      <Document
        file={fileUrl}
        onLoadSuccess={({ numPages: loaded }) => onLoadSuccess(loaded)}
        onLoadError={() => onLoadError()}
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
          Array.from(new Array(numPages), (_el, index) => {
            const pageNum = index + 1;
            return (
              <LazyPdfPage
                key={`page_${pageNum}`}
                pageNum={pageNum}
                renderedWidth={renderedWidth}
                devicePixelRatio={devicePixelRatio}
                isPulsing={pulsingPage === pageNum}
                forceMount={Math.abs(pageNum - targetPage) <= 1}
                rootMargin={pdfObserverMargin}
                scrollRoot={scrollRootEl}
                textRenderer={textRenderer}
                registerRef={(el) => registerPageRef(pageNum, el)}
              />
            );
          })}
      </Document>
    </div>
  );
}
