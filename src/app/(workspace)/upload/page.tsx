"use client";

import { useState, useRef, useEffect } from "react";
import {
  UploadCloud,
  File as FileIcon,
  X,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Scale,
  ShieldAlert,
  ArrowRight,
  Check,
} from "lucide-react";
import { uploadDocumentAction } from "@/app/actions/engine-actions";
import {
  FILE_INPUT_ACCEPT,
  SUPPORTED_FORMATS_LABEL,
  validateUploadFile,
  sanitizeUserErrorMessage,
} from "@/lib/file-validation";
import Link from "next/link";
import { useRouter } from "next/navigation";

type PendingUploadAction =
  | { type: "browse" }
  | { type: "drop"; file: File }
  | null;

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingUploadAction>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!pendingAction) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPendingAction(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [pendingAction]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      setPendingAction({ type: "drop", file: droppedFile });
    }
  };

  const handleBrowseClick = () => {
    setPendingAction({ type: "browse" });
  };

  const handleConfirmOwnershipNotice = () => {
    const action = pendingAction;
    setPendingAction(null);

    if (!action) return;

    if (action.type === "browse") {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
        fileInputRef.current.click();
      }
    } else if (action.type === "drop") {
      void validateAndSetFile(action.file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = async (selectedFile: File) => {
    setError(null);
    setSuccess(null);

    const check = await validateUploadFile(selectedFile);
    if (!check.valid) {
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setError(
        check.error ||
          `This file is not supported. Please upload a ${SUPPORTED_FORMATS_LABEL} file.`
      );
      return;
    }

    setFile(selectedFile);
  };

  const clearFile = () => {
    setFile(null);
    setError(null);
    setSuccess(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      // Re-verify client-side before sending over the network
      const check = await validateUploadFile(file);
      if (!check.valid) {
        setError(
          check.error ||
            `This file is not supported. Please upload a ${SUPPORTED_FORMATS_LABEL} file.`
        );
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      const formData = new FormData();
      formData.append("file", file);

      const result = await uploadDocumentAction(formData);

      if (!result || !result.ok) {
        setError(
          sanitizeUserErrorMessage(
            result?.error,
            "Failed to upload document. Please ensure it is a supported file under 10 MB."
          )
        );
        if (
          result?.code === "UNSUPPORTED_FILE" ||
          result?.code === "INVALID_CONTENT" ||
          result?.code === "EMPTY_FILE" ||
          result?.code === "FILE_TOO_LARGE"
        ) {
          setFile(null);
          if (fileInputRef.current) fileInputRef.current.value = "";
        }
        return;
      }

      const uploadedName = result.data.filename || file.name;
      setSuccess(result.data.message || "Document uploaded successfully!");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      setTimeout(() => {
        router.push(`/documents?analyzing=${encodeURIComponent(uploadedName)}`);
      }, 700);
    } catch (err: unknown) {
      const raw = err instanceof Error ? err.message : "";
      setError(
        sanitizeUserErrorMessage(
          raw,
          "Unable to upload this document right now. Please try again."
        )
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-4xl mx-auto w-full min-w-0 flex-1 flex flex-col">
      <div className="mb-6 sm:mb-8">
        <Link
          prefetch={false}
          href="/documents"
          className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#666666] hover:text-[#000000] transition-colors mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Repository
        </Link>
        <h1 className="text-2xl sm:text-3xl font-light text-[#000000] tracking-tight mb-1.5 sm:mb-2">
          Upload Document
        </h1>
        <p className="text-xs sm:text-sm text-[#666666]">
          Upload a contract or agreement you own or are authorized to review.
        </p>
      </div>

      <div className="bg-[#FFFFFF] border border-[#D1D1D6] shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-4 sm:p-10">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-4 bg-[#FFF0F0] border border-[#FFCCCC] mb-6"
          >
            <AlertTriangle className="w-4 h-4 text-[#CC0000] shrink-0 mt-0.5" />
            <p className="text-xs text-[#CC0000] font-bold break-words">{error}</p>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-2.5 p-4 bg-[#E6F4E6] border border-[#B3E6B3] mb-6"
          >
            <CheckCircle2 className="w-4 h-4 text-[#008800] shrink-0 mt-0.5" />
            <div className="flex flex-col min-w-0">
              <p className="text-xs text-[#008800] font-bold break-words">{success}</p>
              <p className="text-[10px] text-[#008800] mt-1 uppercase tracking-widest">
                Tracking live verification...
              </p>
            </div>
          </div>
        )}

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed flex flex-col items-center justify-center px-4 py-10 sm:p-16 transition-colors text-center ${
            isDragging
              ? "border-[#000000] bg-[#FAFAFA]"
              : "border-[#D1D1D6] bg-[#FFFFFF] hover:bg-[#FAFAFA]"
          } ${file ? "hidden" : "flex"}`}
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F4F4F6] flex items-center justify-center mb-4">
            <UploadCloud className="w-7 h-7 sm:w-8 sm:h-8 text-[#666666]" />
          </div>
          <h3 className="text-sm font-bold text-[#000000] mb-1.5">
            Drag and drop your file here
          </h3>
          <p className="text-xs text-[#666666] mb-6 max-w-xs">
            Supports PDF, DOCX, XLSX, PPTX, TXT, CSV, PNG, JPG, TIFF, WEBP (Max 10MB)
          </p>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept={FILE_INPUT_ACCEPT}
          />

          <button
            type="button"
            onClick={handleBrowseClick}
            className="min-h-[44px] w-full sm:w-auto bg-[#000000] text-[#FFFFFF] px-6 py-3 sm:py-2.5 text-[10px] font-bold uppercase tracking-widest hover:bg-[#333333] transition-colors shadow-sm cursor-pointer"
          >
            Browse Files
          </button>
        </div>

        {file && (
          <div className="flex flex-col gap-5 sm:gap-6">
            <div className="flex items-center justify-between gap-3 p-3.5 sm:p-4 border border-[#EBEBEF] bg-[#FAFAFA]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 bg-[#FFFFFF] border border-[#D1D1D6] shrink-0">
                  <FileIcon className="w-5 h-5 text-[#000000]" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs sm:text-sm font-bold text-[#000000] truncate">
                    {file.name}
                  </span>
                  <span className="text-[10px] text-[#666666] uppercase tracking-widest mt-0.5">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
              </div>
              <button
                type="button"
                aria-label="Remove selected file"
                onClick={clearFile}
                disabled={isUploading}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center p-2 text-[#999999] hover:text-[#CC0000] hover:bg-[#FFF0F0] transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-[#EBEBEF]">
              <button
                type="button"
                onClick={clearFile}
                disabled={isUploading}
                className="min-h-[44px] w-full sm:w-auto px-6 py-3 sm:py-2.5 bg-[#FFFFFF] border border-[#D1D1D6] text-[#000000] text-[10px] font-bold uppercase tracking-widest hover:bg-[#F4F4F6] transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUpload}
                disabled={isUploading}
                className="min-h-[44px] w-full sm:w-auto px-6 py-3 sm:py-2.5 bg-[#000000] text-[#FFFFFF] text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#333333] transition-colors shadow-sm sm:min-w-[160px] disabled:opacity-50 cursor-pointer"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-3.5 h-3.5" /> Confirm Upload
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MANDATORY EVERY-UPLOAD OWNERSHIP & RESPONSIBILITY GATE */}
      {pendingAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-ownership-title"
          className="fixed inset-0 z-[200] w-full h-[100dvh] bg-[#080808]/85 flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto overscroll-contain"
        >
          <div className="w-full sm:max-w-lg max-h-[92dvh] sm:max-h-[calc(100dvh-3rem)] flex flex-col bg-[#FFFFFF] border-t sm:border border-[#000000] shadow-2xl overflow-hidden pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-0">
            {/* Top Brand Header */}
            <div className="px-5 sm:px-6 py-4 bg-[#FAFAFA] border-b border-[#E5E5EA] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-6 w-6 bg-[#000000] flex items-center justify-center shrink-0">
                  <Scale className="h-3 w-3 text-[#FFFFFF]" strokeWidth={2} />
                </div>
                <span className="font-bold text-xs tracking-tight text-[#000000] truncate">
                  AMALDA LEGAL
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#666666] shrink-0">
                Required Before Upload
              </span>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-7 overflow-y-auto overscroll-contain flex-1 min-h-0">
              <div className="flex items-start gap-3.5 mb-4">
                <div className="h-9 w-9 bg-[#F4F4F6] border border-[#D1D1D6] flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldAlert className="w-4 h-4 text-[#000000]" />
                </div>
                <div>
                  <h2
                    id="upload-ownership-title"
                    className="text-lg sm:text-xl font-light text-[#000000] tracking-tight leading-snug"
                  >
                    Confirm <span className="font-bold">Document Ownership.</span>
                  </h2>
                  <p className="text-xs text-[#666666] mt-1 leading-relaxed">
                    Please upload only documents you own or have explicit permission to review.
                  </p>
                </div>
              </div>

              <div className="border border-[#E5E5EA] bg-[#FAFAFA] divide-y divide-[#E5E5EA] mb-5">
                <div className="p-3.5 flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#000000] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#333333] leading-relaxed">
                    You confirm that you are the owner of this file or hold legal authorization
                    from the rights holder to upload and review it.
                  </p>
                </div>
                <div className="p-3.5 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-[#000000] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#333333] leading-relaxed">
                    If you upload third-party or unauthorized documents,{" "}
                    <strong className="text-[#000000]">AMALDA Legal is not responsible</strong> for
                    any resulting disclosure, breach of confidentiality, or legal liability.
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-[#666666] leading-relaxed mb-5">
                By continuing, you accept full responsibility for your right to upload this file
                under our{" "}
                <Link
                  prefetch={false}
                  href="/terms"
                  className="text-[#000000] font-semibold underline underline-offset-4 hover:opacity-70"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  prefetch={false}
                  href="/disclaimer"
                  className="text-[#000000] font-semibold underline underline-offset-4 hover:opacity-70"
                >
                  Legal Disclaimer
                </Link>
                .
              </p>

              <div className="flex flex-col-reverse sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => setPendingAction(null)}
                  className="min-h-[44px] sm:w-auto bg-[#FFFFFF] hover:bg-[#F4F4F6] border border-[#D1D1D6] hover:border-[#000000] text-[#000000] px-5 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmOwnershipNotice}
                  className="min-h-[44px] flex-1 bg-[#000000] hover:bg-[#262626] text-[#FFFFFF] px-5 py-3 text-[10px] font-bold uppercase tracking-widest inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>I Understand &amp; Select File</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
