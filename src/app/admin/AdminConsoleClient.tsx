"use client";

import { useState, useMemo, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  getAdminOverviewAction,
  adminHardDeleteDocumentAction,
  adminHardDeleteUserAction,
  type AdminOverviewData,
  type AdminUserRecord,
  type AdminDocumentRecord,
} from "./actions";
import {
  Scale,
  Users,
  FileText,
  Database,
  Activity,
  Trash2,
  RefreshCw,
  Lock,
  Search,
  AlertTriangle,
  X,
  Loader2,
  Shield,
  CheckCircle2,
  Eye,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
} from "lucide-react";

const CustomDocumentViewer = dynamic(
  () => import("@/components/CustomDocumentViewer"),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-col items-center justify-center h-full text-gray-300 bg-[#525659] p-6">
        <Loader2 className="w-7 h-7 animate-spin mb-3" />
        <p className="text-xs font-medium">Opening viewer...</p>
      </div>
    ),
  }
);

type AdminTab = "users" | "documents";

type PendingDelete =
  | { type: "user"; record: AdminUserRecord }
  | { type: "document"; record: AdminDocumentRecord }
  | null;

const PAGE_SIZES = [10, 20, 50] as const;

const DATE_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

function fmtDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : DATE_FMT.format(d);
}

function getFileExtension(filename: string): string {
  const parts = filename.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : "FILE";
}

function formatStatusLabel(status: string): string {
  if (status === "COMPLETED") return "Ready";
  if (status === "FAILED") return "Failed";
  if (status === "PROCESSING" || status === "PENDING") return "Processing";
  return status;
}

export default function AdminConsoleClient({
  initialData,
}: {
  initialData: AdminOverviewData;
}) {
  const [data, setData] = useState<AdminOverviewData>(initialData);
  const [activeTab, setActiveTab] = useState<AdminTab>("users");
  const [search, setSearch] = useState("");
  const [ownerFilter, setOwnerFilter] = useState<{ userId: string; label: string } | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLocking, setIsLocking] = useState(false);

  // Secure Document Viewer Drawer state
  const [viewingDoc, setViewingDoc] = useState<AdminDocumentRecord | null>(null);
  const [viewerBlobUrl, setViewerBlobUrl] = useState<string | null>(null);
  const [viewerMimeType, setViewerMimeType] = useState<string>("application/pdf");
  const [viewerPages, setViewerPages] = useState<{ pageNumber: number; text: string }[]>([]);
  const [isLoadingViewer, setIsLoadingViewer] = useState(false);
  const [viewerError, setViewerError] = useState<string | null>(null);

  // Permanent delete modal state
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);
  const [confirmInput, setConfirmInput] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Prevent browser Back-Forward Cache (BFCache) from displaying a locked session
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        window.location.reload();
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  // Lock background scroll when viewer drawer or modal is open
  useEffect(() => {
    if (viewingDoc || pendingDelete) {
      const prevBody = document.body.style.overflow;
      const prevHtml = document.documentElement.style.overflow;
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevBody;
        document.documentElement.style.overflow = prevHtml;
      };
    }
  }, [viewingDoc, pendingDelete]);

  // Load selected document into AMALDA Secure Viewer
  useEffect(() => {
    let objectUrl: string | null = null;
    let isCancelled = false;

    const loadDoc = async () => {
      if (!viewingDoc) {
        setViewerBlobUrl(null);
        setViewerPages([]);
        setViewerError(null);
        setIsLoadingViewer(false);
        return;
      }

      setIsLoadingViewer(true);
      setViewerBlobUrl(null);
      setViewerPages([]);
      setViewerError(null);

      try {
        const res = await fetch(
          `/api/admin/documents/file?id=${encodeURIComponent(
            String(viewingDoc.id)
          )}&filename=${encodeURIComponent(viewingDoc.filename)}`,
          { credentials: "same-origin" }
        );
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Unable to open this file.");
        }

        const mime = json.mimeType || "application/pdf";
        const byteChars = atob(json.fileData);
        const bytes = new Uint8Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) {
          bytes[i] = byteChars.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: mime });
        objectUrl = URL.createObjectURL(blob);

        if (!isCancelled) {
          setViewerMimeType(mime);
          setViewerPages(Array.isArray(json.extractedPages) ? json.extractedPages : []);
          setViewerBlobUrl(objectUrl);
        }
      } catch (err) {
        if (!isCancelled) {
          setViewerError(err instanceof Error ? err.message : "Failed to load document.");
        }
      } finally {
        if (!isCancelled) setIsLoadingViewer(false);
      }
    };

    loadDoc();

    return () => {
      isCancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [viewingDoc]);

  const handleLock = async () => {
    if (isLocking) return;
    setIsLocking(true);
    try {
      await fetch("/api/admin/lock", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
    } catch {
      // Proceed to hard redirect even if network request fails
    } finally {
      window.location.replace("/admin/login");
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setFeedback(null);
    try {
      const fresh = await getAdminOverviewAction();
      setData(fresh);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Could not refresh data.",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleViewUserFiles = (user: AdminUserRecord) => {
    setOwnerFilter({
      userId: user.id,
      label: user.full_name ? `${user.full_name} (${user.email})` : user.email,
    });
    setActiveTab("documents");
    setSearch("");
    setPage(1);
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data.users;
    return data.users.filter(
      (u) =>
        u.email.toLowerCase().includes(q) ||
        u.full_name.toLowerCase().includes(q) ||
        u.organization.toLowerCase().includes(q) ||
        u.job_title.toLowerCase().includes(q)
    );
  }, [data.users, search]);

  const filteredDocs = useMemo(() => {
    let list = data.documents;
    if (ownerFilter) {
      list = list.filter((d) => d.user_id === ownerFilter.userId);
    }
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (d) =>
        d.filename.toLowerCase().includes(q) ||
        d.owner_email.toLowerCase().includes(q) ||
        d.status.toLowerCase().includes(q)
    );
  }, [data.documents, ownerFilter, search]);

  const totalItems = activeTab === "users" ? filteredUsers.length : filteredDocs.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, totalItems);

  const paginatedUsers = filteredUsers.slice(startIdx, endIdx);
  const paginatedDocs = filteredDocs.slice(startIdx, endIdx);

  const expectedConfirmation =
    pendingDelete?.type === "user"
      ? pendingDelete.record.email
      : pendingDelete?.type === "document"
      ? pendingDelete.record.filename
      : "";

  const executePermanentDelete = async () => {
    if (!pendingDelete || confirmInput.trim() !== expectedConfirmation || isDeleting) return;
    setIsDeleting(true);
    setFeedback(null);

    try {
      if (pendingDelete.type === "user") {
        await adminHardDeleteUserAction(pendingDelete.record.id);
        setFeedback({
          type: "success",
          text: `${pendingDelete.record.email} and all of their files and history have been permanently removed.`,
        });
      } else {
        await adminHardDeleteDocumentAction(pendingDelete.record.id);
        if (viewingDoc?.id === pendingDelete.record.id) {
          setViewingDoc(null);
        }
        setFeedback({
          type: "success",
          text: `${pendingDelete.record.filename} has been permanently deleted.`,
        });
      }

      const fresh = await getAdminOverviewAction();
      setData(fresh);
      setPendingDelete(null);
      setConfirmInput("");
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Could not complete deletion.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-[100svh] w-full bg-[#F7F7F9] text-[#0A0A0C] font-sans antialiased flex flex-col">
      {/* Top Bar */}
      <header className="h-14 sm:h-16 w-full bg-[#0A0A0C] text-[#FFFFFF] px-3.5 sm:px-8 lg:px-12 flex items-center justify-between gap-2.5 sm:gap-3 sticky top-0 z-30 border-b border-[#1E1E24] shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="h-6 w-6 bg-[#FFFFFF] flex items-center justify-center shrink-0">
            <Scale className="h-3 w-3 text-[#0A0A0C]" strokeWidth={2.2} />
          </div>
          <span className="font-semibold text-xs tracking-tight truncate">AMALDA Legal</span>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#1C1C22] border border-[#2C2C35] text-[10px] font-medium text-[#D4D4D8] shrink-0">
            <Shield className="w-3 h-3" /> Admin Console
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden md:inline text-xs text-[#A1A1AA] mr-2 truncate max-w-[220px]">
            {data.admin_email}
          </span>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing || isLocking}
            aria-label="Refresh data"
            className="h-9 px-2.5 sm:px-3 bg-[#18181D] hover:bg-[#27272F] border border-[#2C2C35] text-xs font-medium text-[#FFFFFF] inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleLock}
            disabled={isLocking}
            className="h-9 px-3 sm:px-3.5 bg-[#FFFFFF] hover:bg-[#E4E4E7] text-[#0A0A0C] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isLocking ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Lock className="w-3.5 h-3.5" />
            )}
            <span>{isLocking ? "Locking..." : "Lock"}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3.5 sm:px-8 lg:px-12 py-4 sm:py-8 pb-[max(2rem,env(safe-area-inset-bottom))] flex flex-col gap-4 sm:gap-6 min-w-0">
        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`p-3.5 sm:p-4 border flex items-start justify-between gap-3 min-w-0 ${
              feedback.type === "success"
                ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]"
                : "bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]"
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {feedback.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <p className="text-xs font-medium leading-relaxed break-words">{feedback.text}</p>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss notification"
              className="p-1 opacity-60 hover:opacity-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Summary Metrics */}
        <section className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full min-w-0">
          <div className="bg-[#FFFFFF] border border-[#E4E4E7] p-3.5 sm:p-5 min-w-0">
            <div className="flex items-center justify-between gap-2 text-[#71717A] mb-2">
              <span className="text-[11px] font-medium truncate">People</span>
              <Users className="w-4 h-4 shrink-0" />
            </div>
            <p className="text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums">
              {data.stats.total_users}
            </p>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E4E4E7] p-3.5 sm:p-5 min-w-0">
            <div className="flex items-center justify-between gap-2 text-[#71717A] mb-2">
              <span className="text-[11px] font-medium truncate">Documents</span>
              <FileText className="w-4 h-4 shrink-0" />
            </div>
            <div className="flex items-baseline justify-between gap-2 flex-wrap">
              <p className="text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums">
                {data.stats.total_documents}
              </p>
              <span className="text-[11px] text-[#71717A]">
                {data.stats.failed_documents} failed
              </span>
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E4E4E7] p-3.5 sm:p-5 min-w-0">
            <div className="flex items-center justify-between gap-2 text-[#71717A] mb-2">
              <span className="text-[11px] font-medium truncate">Indexed Sections</span>
              <Database className="w-4 h-4 shrink-0" />
            </div>
            <p className="text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums">
              {data.stats.total_chunks.toLocaleString()}
            </p>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E4E4E7] p-3.5 sm:p-5 min-w-0">
            <div className="flex items-center justify-between gap-2 text-[#71717A] mb-2">
              <span className="text-[11px] font-medium truncate">Reviews Run</span>
              <Activity className="w-4 h-4 shrink-0" />
            </div>
            <div className="flex items-baseline justify-between gap-2 flex-wrap">
              <p className="text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums">
                {data.stats.total_queries}
              </p>
              <span className="text-[11px] text-[#71717A]">
                {data.stats.total_threads} threads
              </span>
            </div>
          </div>
        </section>

        {/* Main Directory Card */}
        <section className="bg-[#FFFFFF] border border-[#E4E4E7] overflow-hidden w-full min-w-0">
          {/* Tabs & Search */}
          <div className="p-3.5 sm:px-5 sm:py-4 border-b border-[#E4E4E7] flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#FAFAFB] min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full md:w-auto min-w-0">
              <div className="grid grid-cols-2 sm:inline-flex border border-[#E4E4E7] bg-[#FFFFFF] w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("users");
                    setOwnerFilter(null);
                    setSearch("");
                    setPage(1);
                  }}
                  className={`min-h-[40px] sm:min-h-[36px] px-3 sm:px-4 py-2 text-xs font-medium transition-colors cursor-pointer truncate ${
                    activeTab === "users"
                      ? "bg-[#0A0A0C] text-[#FFFFFF]"
                      : "text-[#52525B] hover:text-[#0A0A0C]"
                  }`}
                >
                  People ({data.users.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("documents");
                    setSearch("");
                    setPage(1);
                  }}
                  className={`min-h-[40px] sm:min-h-[36px] px-3 sm:px-4 py-2 text-xs font-medium border-l border-[#E4E4E7] transition-colors cursor-pointer truncate ${
                    activeTab === "documents"
                      ? "bg-[#0A0A0C] text-[#FFFFFF]"
                      : "text-[#52525B] hover:text-[#0A0A0C]"
                  }`}
                >
                  Documents ({data.documents.length})
                </button>
              </div>

              {ownerFilter && activeTab === "documents" && (
                <div className="inline-flex items-center justify-between sm:justify-start gap-2 px-3 py-2 sm:py-1.5 bg-[#F4F4F6] border border-[#D4D4D8] text-xs text-[#0A0A0C] min-w-0">
                  <span className="truncate">
                    Owner: <strong className="font-semibold">{ownerFilter.label}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setOwnerFilter(null);
                      setPage(1);
                    }}
                    aria-label="Clear owner filter"
                    className="p-0.5 text-[#71717A] hover:text-[#0A0A0C] cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="relative w-full md:w-80 min-w-0">
              <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={
                  activeTab === "users"
                    ? "Search by name, email, or firm..."
                    : "Search by file name or owner..."
                }
                className="w-full h-10 sm:h-9 pl-9 pr-8 bg-[#FFFFFF] border border-[#E4E4E7] focus:border-[#0A0A0C] text-[16px] sm:text-xs text-[#0A0A0C] placeholder:text-[#A1A1AA] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#71717A] hover:text-[#0A0A0C] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* PEOPLE VIEW */}
          {activeTab === "users" && (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E4E4E7] text-[11px] font-medium text-[#71717A] bg-[#FFFFFF]">
                      <th className="px-5 py-3">Person</th>
                      <th className="px-4 py-3">Role &amp; Organization</th>
                      <th className="px-4 py-3">Jurisdiction</th>
                      <th className="px-4 py-3">Files</th>
                      <th className="px-4 py-3">Joined</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F3] text-xs">
                    {paginatedUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-[#FAFAFB] transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#0A0A0C]">
                              {u.full_name || "Unnamed User"}
                            </span>
                            {u.is_root_admin && (
                              <span className="px-1.5 py-0.5 bg-[#0A0A0C] text-[#FFFFFF] text-[9px] font-semibold uppercase tracking-wider">
                                Admin
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#71717A] mt-0.5">{u.email}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-[#0A0A0C] font-medium">{u.job_title || "—"}</p>
                          <p className="text-[11px] text-[#71717A]">{u.organization || "—"}</p>
                        </td>
                        <td className="px-4 py-3.5 text-[#52525B]">
                          {u.default_jurisdiction || "—"}
                        </td>
                        <td className="px-4 py-3.5 tabular-nums">
                          {u.document_count > 0 ? (
                            <button
                              type="button"
                              onClick={() => handleViewUserFiles(u)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0A0A0C] hover:underline underline-offset-4 cursor-pointer"
                            >
                              <FolderOpen className="w-3.5 h-3.5 text-[#52525B]" />
                              <span>
                                {u.document_count} {u.document_count === 1 ? "file" : "files"}
                              </span>
                            </button>
                          ) : (
                            <span className="text-[#A1A1AA]">No files</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-[#71717A] whitespace-nowrap">
                          {fmtDate(u.created_at)}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          {u.is_root_admin ? (
                            <span className="text-[11px] text-[#A1A1AA]">Protected</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setPendingDelete({ type: "user", record: u });
                                setConfirmInput("");
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#DC2626] hover:text-[#FFFFFF] hover:border-[#DC2626] text-[#B91C1C] text-[11px] font-medium transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete user</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-[#F0F0F3]">
                {paginatedUsers.map((u) => (
                  <div key={u.id} className="p-3.5 sm:p-4 flex flex-col gap-3 min-w-0">
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-sm font-semibold text-[#0A0A0C] truncate">
                            {u.full_name || "Unnamed User"}
                          </span>
                          {u.is_root_admin && (
                            <span className="px-1.5 py-0.5 bg-[#0A0A0C] text-[#FFFFFF] text-[9px] font-semibold uppercase shrink-0">
                              Admin
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#71717A] break-all mt-0.5">{u.email}</p>
                      </div>
                      <span className="text-[11px] text-[#71717A] shrink-0">
                        {fmtDate(u.created_at)}
                      </span>
                    </div>

                    {(u.job_title || u.organization || u.default_jurisdiction) && (
                      <p className="text-xs text-[#52525B] leading-relaxed break-words">
                        {[u.job_title, u.organization, u.default_jurisdiction]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {u.document_count > 0 ? (
                        <button
                          type="button"
                          onClick={() => handleViewUserFiles(u)}
                          className="h-10 px-3 border border-[#E4E4E7] bg-[#FAFAFB] active:bg-[#F0F0F3] text-xs font-medium text-[#0A0A0C] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {u.document_count} {u.document_count === 1 ? "file" : "files"}
                          </span>
                        </button>
                      ) : (
                        <div className="h-10 px-3 border border-[#F0F0F3] bg-[#FAFAFB] text-xs text-[#A1A1AA] inline-flex items-center justify-center">
                          No files
                        </div>
                      )}

                      {u.is_root_admin ? (
                        <div className="h-10 px-3 border border-[#F0F0F3] bg-[#FAFAFB] text-xs text-[#A1A1AA] inline-flex items-center justify-center">
                          Protected
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setPendingDelete({ type: "user", record: u });
                            setConfirmInput("");
                          }}
                          className="h-10 px-3 border border-[#FECACA] bg-[#FEF2F2] active:bg-[#FEE2E2] text-[#B91C1C] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">Delete user</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {filteredUsers.length === 0 && (
                <div className="px-5 py-12 text-center text-xs text-[#71717A]">
                  No matching people found.
                </div>
              )}
            </>
          )}

          {/* DOCUMENTS VIEW */}
          {activeTab === "documents" && (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E4E4E7] text-[11px] font-medium text-[#71717A] bg-[#FFFFFF]">
                      <th className="px-5 py-3">Document</th>
                      <th className="px-4 py-3">Owner</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Uploaded</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F3] text-xs">
                    {paginatedDocs.map((d) => (
                      <tr key={d.id} className="hover:bg-[#FAFAFB] transition-colors">
                        <td className="px-5 py-3.5 max-w-md">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="px-1.5 py-0.5 bg-[#F4F4F6] border border-[#E4E4E7] text-[10px] font-mono font-semibold text-[#52525B] shrink-0">
                              {getFileExtension(d.filename)}
                            </span>
                            <div className="min-w-0">
                              <p
                                className="font-semibold text-[#0A0A0C] truncate"
                                title={d.filename}
                              >
                                {d.filename}
                              </p>
                              {d.error_message && (
                                <p className="text-[11px] text-[#DC2626] truncate mt-0.5">
                                  {d.error_message}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-[#52525B]">{d.owner_email}</td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium border ${
                              d.status === "COMPLETED"
                                ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                                : d.status === "FAILED"
                                ? "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]"
                                : "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]"
                            }`}
                          >
                            {formatStatusLabel(d.status)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-[#71717A] whitespace-nowrap">
                          {fmtDate(d.created_at)}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setViewingDoc(d)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E4E4E7] bg-[#FFFFFF] hover:border-[#0A0A0C] hover:bg-[#0A0A0C] hover:text-[#FFFFFF] text-[#0A0A0C] text-[11px] font-medium transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPendingDelete({ type: "document", record: d });
                                setConfirmInput("");
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#DC2626] hover:text-[#FFFFFF] hover:border-[#DC2626] text-[#B91C1C] text-[11px] font-medium transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-[#F0F0F3]">
                {paginatedDocs.map((d) => (
                  <div key={d.id} className="p-3.5 sm:p-4 flex flex-col gap-3 min-w-0">
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 bg-[#F4F4F6] border border-[#E4E4E7] text-[10px] font-mono font-semibold text-[#52525B]">
                            {getFileExtension(d.filename)}
                          </span>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 text-[10px] font-medium border ${
                              d.status === "COMPLETED"
                                ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                                : d.status === "FAILED"
                                ? "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]"
                                : "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]"
                            }`}
                          >
                            {formatStatusLabel(d.status)}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#71717A] shrink-0">
                          {fmtDate(d.created_at)}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#0A0A0C] break-all leading-snug">
                        {d.filename}
                      </p>
                      <p className="text-xs text-[#71717A] mt-1 break-all">{d.owner_email}</p>
                      {d.error_message && (
                        <p className="text-[11px] text-[#DC2626] mt-1 break-words">
                          {d.error_message}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setViewingDoc(d)}
                        className="h-10 px-3 border border-[#E4E4E7] bg-[#FFFFFF] active:bg-[#F4F4F6] text-[#0A0A0C] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>View file</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPendingDelete({ type: "document", record: d });
                          setConfirmInput("");
                        }}
                        className="h-10 px-3 border border-[#FECACA] bg-[#FEF2F2] active:bg-[#FEE2E2] text-[#B91C1C] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {filteredDocs.length === 0 && (
                <div className="px-5 py-12 text-center text-xs text-[#71717A]">
                  No matching documents found.
                </div>
              )}
            </>
          )}

          {/* Touch-Friendly Pagination Footer */}
          {totalItems > 0 && (
            <div className="px-3.5 sm:px-5 py-4 border-t border-[#E4E4E7] bg-[#FAFAFB] flex flex-col sm:flex-row items-center justify-between gap-3.5 text-xs text-[#52525B]">
              <div className="tabular-nums">
                Showing <strong className="text-[#0A0A0C]">{startIdx + 1}</strong>–
                <strong className="text-[#0A0A0C]">{endIdx}</strong> of{" "}
                <strong className="text-[#0A0A0C]">{totalItems}</strong>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto">
                <div className="inline-flex items-center gap-2">
                  <span className="text-[11px] text-[#71717A]">Rows</span>
                  <div
                    role="group"
                    aria-label="Rows per page"
                    className="inline-flex border border-[#E4E4E7] bg-[#FFFFFF]"
                  >
                    {PAGE_SIZES.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setPageSize(size);
                          setPage(1);
                        }}
                        className={`min-w-[36px] h-9 sm:h-8 px-2.5 text-xs font-medium tabular-nums border-l first:border-l-0 border-[#E4E4E7] transition-colors cursor-pointer ${
                          pageSize === size
                            ? "bg-[#0A0A0C] text-[#FFFFFF]"
                            : "text-[#52525B] hover:text-[#0A0A0C]"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                    className="h-9 w-9 sm:h-8 sm:w-8 inline-flex items-center justify-center bg-[#FFFFFF] border border-[#E4E4E7] hover:border-[#0A0A0C] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-2 tabular-nums text-[#0A0A0C] font-medium">
                    {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Next page"
                    className="h-9 w-9 sm:h-8 sm:w-8 inline-flex items-center justify-center bg-[#FFFFFF] border border-[#E4E4E7] hover:border-[#0A0A0C] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* AMALDA Secure Document Viewer Drawer */}
      {viewingDoc && (
        <div className="fixed inset-0 z-50 w-full h-[100dvh] bg-[#0A0A0C]/75 flex justify-end overscroll-contain">
          <div className="w-full lg:w-[75vw] xl:w-[68vw] h-[100dvh] bg-[#FFFFFF] flex flex-col shadow-2xl lg:border-l border-[#27272F]">
            {/* Drawer Header */}
            <div className="px-3.5 sm:px-6 py-3 bg-[#0A0A0C] text-[#FFFFFF] flex items-center justify-between gap-3 shrink-0 border-b border-[#1E1E24]">
              <div className="min-w-0">
                <h2 className="text-xs sm:text-sm font-semibold truncate">
                  {viewingDoc.filename}
                </h2>
                <p className="text-[11px] text-[#A1A1AA] truncate mt-0.5">
                  {viewingDoc.owner_email} · {fmtDate(viewingDoc.created_at)}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setPendingDelete({ type: "document", record: viewingDoc });
                    setConfirmInput("");
                  }}
                  aria-label="Delete document"
                  className="h-9 px-3 bg-[#2A1215] hover:bg-[#DC2626] border border-[#5C1D24] text-xs font-medium text-[#FCA5A5] hover:text-[#FFFFFF] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Delete</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingDoc(null)}
                  aria-label="Close viewer"
                  className="h-9 w-9 inline-flex items-center justify-center bg-[#18181D] hover:bg-[#27272F] text-[#FFFFFF] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Secure Viewer Canvas */}
            <div className="flex-1 relative bg-[#525659] min-h-0">
              {isLoadingViewer ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-[#E4E4E7] p-6">
                  <Loader2 className="w-8 h-8 animate-spin mb-3" />
                  <p className="text-xs font-medium">Loading document...</p>
                </div>
              ) : viewerError ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-[#FEF2F2]">
                  <AlertTriangle className="w-8 h-8 text-[#DC2626] mb-3" />
                  <p className="text-sm font-semibold text-[#991B1B] mb-1">
                    Could not open this document
                  </p>
                  <p className="text-xs text-[#B91C1C] max-w-md">{viewerError}</p>
                </div>
              ) : viewerBlobUrl ? (
                <CustomDocumentViewer
                  fileUrl={viewerBlobUrl}
                  mimeType={viewerMimeType}
                  filename={viewingDoc.filename}
                  extractedPages={viewerPages}
                  targetPage={1}
                />
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Typed-Confirmation Permanent Delete Modal */}
      {pendingDelete && (
        <div className="fixed inset-0 z-[60] w-full h-[100dvh] bg-[#0A0A0C]/75 flex items-center justify-center p-3 sm:p-4 overscroll-contain">
          <div className="w-full max-w-md max-h-[calc(100dvh-1.5rem)] overflow-y-auto bg-[#FFFFFF] border border-[#E4E4E7] shadow-2xl p-5 sm:p-7">
            <div className="flex items-start justify-between gap-3 mb-3.5">
              <div className="flex items-center gap-2.5 text-[#B91C1C]">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h2 className="text-sm font-semibold">
                  {pendingDelete.type === "user"
                    ? "Permanently delete user"
                    : "Permanently delete file"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={isDeleting}
                aria-label="Close dialog"
                className="p-1 text-[#71717A] hover:text-[#0A0A0C] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#52525B] leading-relaxed mb-4">
              {pendingDelete.type === "user"
                ? "This cannot be undone. Their account, uploaded files, and analysis history will be permanently removed."
                : "This cannot be undone. The file and all indexed content will be permanently removed."}
            </p>

            <div className="mb-5">
              <label className="block text-[11px] font-medium text-[#52525B] mb-1.5 break-all">
                Type{" "}
                <span className="font-mono font-semibold text-[#0A0A0C] select-all">
                  {expectedConfirmation}
                </span>{" "}
                to confirm:
              </label>
              <input
                type="text"
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                disabled={isDeleting}
                placeholder={expectedConfirmation}
                className="w-full h-11 sm:h-10 px-3 border border-[#D4D4D8] focus:border-[#DC2626] text-[16px] sm:text-xs font-mono text-[#0A0A0C] focus:outline-none"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={isDeleting}
                className="min-h-[44px] h-11 sm:h-9 px-4 border border-[#E4E4E7] text-xs font-medium text-[#52525B] hover:text-[#0A0A0C] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executePermanentDelete}
                disabled={confirmInput.trim() !== expectedConfirmation || isDeleting}
                className="min-h-[44px] h-11 sm:h-9 px-4 bg-[#DC2626] hover:bg-[#B91C1C] text-[#FFFFFF] text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isDeleting ? "Deleting..." : "Delete permanently"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
