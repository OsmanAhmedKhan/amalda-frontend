"use client";

import { useState, useEffect } from "react";
import {
  Scale,
  LayoutDashboard,
  FileText,
  ShieldAlert,
  Settings as SettingsIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import TopHeader, { type DocumentData } from "@/components/TopHeader";
import LogoutButton from "@/components/LogoutButton";
import { getDocumentsAction } from "@/app/actions/engine-actions";
import { useNetworkProfile } from "@/hooks/useNetworkProfile";

interface WorkspaceShellProps {
  children: React.ReactNode;
  initialDocuments: DocumentData[];
  fullName: string;
  email: string;
  initials: string;
  missingSetupItems?: string[];
}

const WORKSPACE_LINKS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/analyze", label: "Risk Analysis", icon: ShieldAlert },
];

export default function WorkspaceShell({
  children,
  initialDocuments,
  fullName,
  email,
  initials,
  missingSetupItems = [],
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const { pollIntervalMs } = useNetworkProfile();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;
  const setMobileOpen = (open: boolean) => setOpenPath(open ? pathname : null);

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

  const safeDocs = Array.isArray(documents) ? documents : [];
  const totalDocs = safeDocs.length;
  const processingCount = safeDocs.filter(
    (d) => d.status === "PROCESSING" || d.status === "PENDING" || d.status === "QUEUED"
  ).length;

  useEffect(() => {
    if (!mobileOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const navLinkClass = (href: string) => {
    const active = pathname === href || pathname.startsWith(`${href}/`);
    return `relative min-h-[42px] md:min-h-[38px] flex items-center justify-between gap-3 px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.14em] transition-colors ${
      active
        ? "bg-[#000000] text-[#FFFFFF]"
        : "text-[#666666] hover:text-[#000000] hover:bg-[#F4F4F6]"
    }`;
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#F4F4F6] flex font-sans selection:bg-[#D1D1D6] selection:text-[#000000]">
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 w-full h-[100dvh] bg-[#000000]/55 z-40 md:hidden transition-opacity"
        />
      )}

      <aside
        aria-label="Workspace Navigation"
        className={`w-[82vw] max-w-[270px] md:w-64 bg-[#FFFFFF] border-r border-[#D1D1D6] flex flex-col fixed inset-y-0 left-0 h-[100dvh] z-50 transform transition-transform duration-200 ease-out md:translate-x-0 overscroll-contain ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 flex items-center justify-between px-4 sm:px-6 border-b border-[#D1D1D6] shrink-0">
          <Link
            href="/dashboard"
            prefetch={false}
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-80 transition-opacity min-w-0"
          >
            <div className="h-6 w-6 bg-[#000000] flex items-center justify-center shrink-0">
              <Scale className="h-3 w-3 text-[#FFFFFF]" strokeWidth={2} />
            </div>
            <span className="font-bold text-xs tracking-tight text-[#000000] truncate">
              AMALDA LEGAL
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 cursor-pointer text-[#666666] hover:text-[#000000] hover:bg-[#F4F4F6] active:bg-[#EBEBEF] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto overscroll-contain py-5 sm:py-6 px-3.5 flex flex-col gap-1 min-h-0">
          <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#8E8E93] mb-2 px-3 block">
            Workspace
          </span>
          {WORKSPACE_LINKS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`);
            const showCount = href === "/documents" && totalDocs > 0;

            return (
              <Link
                key={href}
                href={href}
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass(href)}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
                {showCount && (
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 tabular-nums shrink-0 ${
                      isActive
                        ? "bg-[#262626] text-[#FFFFFF]"
                        : "bg-[#F4F4F6] text-[#666666] border border-[#E5E5EA]"
                    }`}
                  >
                    {totalDocs}
                  </span>
                )}
              </Link>
            );
          })}

          {processingCount > 0 && (
            <div className="mx-1 mt-4 px-3 py-2.5 bg-[#FAFAFA] border border-[#D1D1D6] flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#000000]">
                <span className="h-1.5 w-1.5 bg-[#0070F3] animate-pulse" />
                Processing
              </span>
              <span className="text-[10px] font-bold text-[#0070F3] tabular-nums">
                {processingCount}
              </span>
            </div>
          )}

          <div className="mt-8">
            <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#8E8E93] mb-2 px-3 block">
              Account
            </span>
            <Link
              href="/settings"
              prefetch={false}
              onClick={() => setMobileOpen(false)}
              className={navLinkClass("/settings")}
            >
              <span className="flex items-center gap-3 min-w-0">
                <SettingsIcon className="w-4 h-4 shrink-0" />
                <span className="truncate">Settings</span>
              </span>
              {missingSetupItems.length > 0 && (
                <span className="h-2 w-2 bg-[#D97706] rounded-full shrink-0" />
              )}
            </Link>
          </div>
        </nav>

        <div className="p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-[#D1D1D6] bg-[#FAFAFA] shrink-0">
          <div className="flex items-center gap-3 px-1">
            <div className="h-8 w-8 bg-[#000000] text-[#FFFFFF] flex items-center justify-center text-[10px] font-bold shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-[#000000] truncate">{fullName}</p>
              <p className="text-[10px] text-[#666666] truncate">{email}</p>
            </div>
            <LogoutButton />
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col md:pl-64 relative min-h-[100dvh] w-full min-w-0">
        <TopHeader
          initialDocuments={initialDocuments}
          missingSetupItems={missingSetupItems}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 w-full min-w-0 relative flex flex-col">{children}</main>
      </div>
    </div>
  );
}
