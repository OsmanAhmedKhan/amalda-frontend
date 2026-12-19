"use client";

import { Suspense, useState, useRef, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  Search,
  Bell,
  Menu,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Sliders,
} from "lucide-react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getDocumentsAction } from "@/app/actions/engine-actions";
import { useNetworkProfile } from "@/hooks/useNetworkProfile";

const CommandPalette = dynamic(() => import("@/components/CommandPalette"), {
  ssr: false,
});

export interface DocumentData {
  id?: string;
  filename?: string;
  slug?: string;
  status?: string;
  is_ready?: boolean;
  created_at?: string;
  uploaded_at?: string;
}

interface TopHeaderProps {
  initialDocuments: DocumentData[];
  missingSetupItems?: string[];
  onOpenMobileMenu?: () => void;
}

const OVERLAY_EVENT = "amalda:overlay-open";

function broadcastOverlayOpen(source: string) {
  window.dispatchEvent(new CustomEvent(OVERLAY_EVENT, { detail: { source } }));
}

function TopHeaderContent({
  initialDocuments,
  missingSetupItems = [],
  onOpenMobileMenu,
}: TopHeaderProps) {
  const { isOffline, isConstrained, pollIntervalMs } = useNetworkProfile();
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [hasLoadedPalette, setHasLoadedPalette] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);

  const openCommandPalette = () => {
    setShowNotifications(false);
    setHasLoadedPalette(true);
    setIsPaletteOpen(true);
    broadcastOverlayOpen("command-palette");
  };

  useEffect(() => {
    const onOverlayOpen = (e: Event) => {
      const source = (e as CustomEvent<{ source?: string }>).detail?.source;
      if (source !== "command-palette") {
        setIsPaletteOpen(false);
      }
      if (source !== "notifications") {
        setShowNotifications(false);
      }
    };
    window.addEventListener(OVERLAY_EVENT, onOverlayOpen);
    return () => window.removeEventListener(OVERLAY_EVENT, onOverlayOpen);
  }, []);

  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowNotifications(false);
        setHasLoadedPalette(true);
        setIsPaletteOpen((prev) => {
          const next = !prev;
          if (next) broadcastOverlayOpen("command-palette");
          return next;
        });
      }
    };
    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, []);

  useEffect(() => {
    if (!showNotifications) return;
    const handlePointerDownOutside = (e: PointerEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowNotifications(false);
    };
    document.addEventListener("pointerdown", handlePointerDownOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDownOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showNotifications]);

  const { data: documents = initialDocuments } = useQuery<DocumentData[]>({
    queryKey: ["documents"],
    queryFn: getDocumentsAction,
    initialData: initialDocuments,
    initialDataUpdatedAt: 0,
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

  const safeDocs: DocumentData[] = useMemo(
    () => (Array.isArray(documents) ? documents : []),
    [documents]
  );

  const failedDocs = safeDocs.filter((d) => d.status === "FAILED");
  const processingDocs = safeDocs.filter(
    (d) => d.status === "PROCESSING" || d.status === "PENDING" || d.status === "QUEUED"
  );

  const setupNotification =
    missingSetupItems.length > 0
      ? [
          {
            id: "workspace-setup-required",
            type: "setup" as const,
            title: "Complete Workspace Setup",
            message: `Add your ${missingSetupItems.join(", ")} in Settings to personalize risk audits and reports.`,
            href: "/settings",
          },
        ]
      : [];

  const notifications = [
    ...setupNotification,
    ...failedDocs.map((doc) => ({
      id: doc.filename || doc.id || "failed",
      type: "error" as const,
      title: "Processing Failed",
      message: `Failed to analyze: ${doc.filename || doc.id}`,
      href: "/documents",
    })),
    ...processingDocs.map((doc) => ({
      id: doc.filename || doc.id || "processing",
      type: "processing" as const,
      title: "Analyzing Document",
      message: `Currently analyzing: ${doc.filename || doc.id}`,
      href: "/documents",
    })),
  ].slice(0, 6);

  const handleMenuClick = () => {
    setIsPaletteOpen(false);
    setShowNotifications(false);
    broadcastOverlayOpen("menu");
    onOpenMobileMenu?.();
  };

  return (
    <>
      <header className="h-16 bg-[#FFFFFF] border-b border-[#D1D1D6] flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-10 sticky top-0 z-30 shrink-0 w-full">
        {/* Left: Menu + Command Palette Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-3 flex-1 min-w-0 max-w-lg">
          <button
            type="button"
            onClick={handleMenuClick}
            aria-label="Open navigation menu"
            className="inline-flex md:hidden cursor-pointer items-center justify-center min-h-[44px] min-w-[44px] -ml-1.5 text-[#666666] hover:text-[#000000] hover:bg-[#F4F4F6] active:bg-[#EBEBEF] transition-colors shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Open command palette"
            className="flex flex-1 min-w-0 items-center justify-between gap-2.5 h-10 bg-[#F9F9FB] hover:bg-[#FFFFFF] border border-[#D1D1D6] sm:border-[#EBEBEF] hover:border-[#000000]/50 px-3 text-left transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Search className="w-4 h-4 text-[#8E8E93] shrink-0" />
              <span className="text-xs text-[#8E8E93] truncate">
                Search contracts or actions...
              </span>
            </span>
            <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#8E8E93] bg-[#FFFFFF] border border-[#D1D1D6] shrink-0">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
          <div ref={notifRef} className="relative">
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={showNotifications}
              onClick={() => {
                const next = !showNotifications;
                setIsPaletteOpen(false);
                setShowNotifications(next);
                if (next) broadcastOverlayOpen("notifications");
              }}
              className="relative inline-flex items-center justify-center h-10 w-10 sm:h-9 sm:w-9 text-[#666666] hover:text-[#000000] hover:bg-[#F4F4F6] active:bg-[#EBEBEF] transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <span className="absolute top-2.5 right-2.5 sm:top-2 sm:right-2 h-2 w-2 bg-[#CC0000] border border-[#FFFFFF]" />
              )}
            </button>

            {showNotifications && (
              <div className="fixed sm:absolute top-16 sm:top-11 right-3 sm:right-0 w-[calc(100vw-1.5rem)] sm:w-80 max-w-sm bg-[#FFFFFF] border border-[#D1D1D6] shadow-xl py-2 z-50">
                <div className="px-4 py-2 border-b border-[#EBEBEF] flex items-center justify-between">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                    Notifications
                  </h3>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-[#999999]">
                    {notifications.length} active
                  </span>
                </div>
                <div className="max-h-[65dvh] sm:max-h-72 overflow-y-auto overscroll-contain">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-[#666666]">
                      <CheckCircle2 className="w-6 h-6 mx-auto mb-2 text-[#D1D1D6]" />
                      You are all caught up!
                    </div>
                  ) : (
                    notifications.map((notif, i) => (
                      <Link
                        key={`${notif.id}-${i}`}
                        href={notif.href}
                        prefetch={false}
                        onClick={() => setShowNotifications(false)}
                        className="px-4 py-3 border-b border-[#F4F4F6] last:border-b-0 hover:bg-[#F9F9FB] active:bg-[#F4F4F6] flex items-start gap-3 transition-colors group"
                      >
                        {notif.type === "setup" ? (
                          <Sliders className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                        ) : notif.type === "error" ? (
                          <AlertTriangle className="w-4 h-4 text-[#CC0000] shrink-0 mt-0.5" />
                        ) : (
                          <Clock className="w-4 h-4 text-[#000000] animate-spin shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                              {notif.title}
                            </span>
                            <ArrowUpRight className="w-3 h-3 text-[#8E8E93] group-hover:text-[#000000] shrink-0" />
                          </div>
                          <p className="text-xs text-[#666666] leading-snug break-words mt-0.5">
                            {notif.message}
                          </p>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Live Network Status Pill */}
          <div className="hidden lg:flex items-center gap-2 border border-[#EBEBEF] px-3 py-1.5 bg-[#FAFAFA]">
            <div
              className={`w-1.5 h-1.5 ${
                isOffline
                  ? "bg-[#CC0000]"
                  : isConstrained
                  ? "bg-[#D97706]"
                  : "bg-[#008800] animate-pulse"
              }`}
            />
            <span className="text-[9px] font-bold uppercase tracking-widest text-[#000000]">
              {isOffline
                ? "Offline · Cached"
                : isConstrained
                ? "Data Saver Mode"
                : "System Online"}
            </span>
          </div>

          <Link
            href="/upload"
            prefetch={false}
            aria-label="Upload Document"
            className="bg-[#000000] text-[#FFFFFF] h-10 w-10 sm:w-auto sm:px-4 text-[10px] font-bold uppercase tracking-widest inline-flex items-center justify-center gap-2 hover:bg-[#333333] active:bg-[#1A1A1A] transition-colors shadow-sm shrink-0"
          >
            <Upload className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="hidden sm:inline">Upload Document</span>
          </Link>
        </div>
      </header>

      {hasLoadedPalette && (
        <CommandPalette
          isOpen={isPaletteOpen}
          onClose={() => setIsPaletteOpen(false)}
          documents={safeDocs}
        />
      )}
    </>
  );
}

export default function TopHeader(props: TopHeaderProps) {
  return (
    <Suspense
      fallback={
        <header className="h-16 bg-[#FFFFFF] border-b border-[#D1D1D6] sticky top-0 z-30 shrink-0 w-full" />
      }
    >
      <TopHeaderContent {...props} />
    </Suspense>
  );
}
