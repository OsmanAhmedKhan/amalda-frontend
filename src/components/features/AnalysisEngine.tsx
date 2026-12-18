"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Upload, FileText, Loader2, Search, CheckCircle2, AlertTriangle, ChevronRight } from "lucide-react";

export default function AnalysisEngine() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [queryInput, setQueryInput] = useState("");

  const uploadMutation = useMutation({
    mutationFn: apiClient.uploadDocument,
    onSuccess: (data) => {
      setActiveTaskId(data.task_id ?? null);
    },
  });

  const taskQuery = useQuery({
    queryKey: ["taskStatus", activeTaskId],
    queryFn: () => apiClient.checkTaskStatus(activeTaskId!),
    enabled: !!activeTaskId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === "COMPLETED" || status === "FAILED") return false;
      return 2000;
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: apiClient.analyzeQuery,
  });

  const handleUpload = () => {
    if (selectedFile) uploadMutation.mutate(selectedFile);
  };

  const handleQuery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim()) return;
    analyzeMutation.mutate({ query: queryInput, strict_mode: true });
  };

  const isProcessing =
    taskQuery.data?.status === "QUEUED" || taskQuery.data?.status === "PROCESSING";
  const isReady = taskQuery.data?.status === "COMPLETED";

  return (
    <div className="w-full max-w-4xl mx-auto space-y-5 sm:space-y-6 px-1 sm:px-0">
      {/* STEP 1: UPLOAD & POLL */}
      <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-4 sm:p-6 shadow-sm">
        <h2 className="text-xs font-bold uppercase tracking-widest text-[#000000] mb-4 flex items-center gap-2">
          <FileText className="w-4 h-4 shrink-0" /> Document Ingestion Engine
        </h2>

        {!activeTaskId && (
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-[#D1D1D6] p-6 sm:p-10 bg-[#FAFAFA] text-center">
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="mb-4 text-xs w-full max-w-xs file:mr-3 file:py-1.5 file:px-3 file:border file:border-[#D1D1D6] file:bg-[#FFFFFF] file:text-[10px] file:font-bold file:uppercase file:tracking-widest"
            />
            <button
              type="button"
              onClick={handleUpload}
              disabled={!selectedFile || uploadMutation.isPending}
              className="w-full sm:w-auto justify-center bg-[#000000] text-[#FFFFFF] px-6 py-3 sm:py-2.5 text-[10px] font-bold uppercase tracking-widest disabled:opacity-50 hover:bg-[#333333] transition-colors flex items-center gap-2"
            >
              {uploadMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              {uploadMutation.isPending ? "Connecting to Backend..." : "Upload & Vectorize"}
            </button>
            {uploadMutation.isError && (
              <p className="text-[10px] text-[#CC0000] mt-3 font-bold">
                Failed to connect to ingestion queue.
              </p>
            )}
          </div>
        )}

        {isProcessing && (
          <div className="p-4 sm:p-6 bg-[#F4F4F6] border border-[#EBEBEF] flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#000000] flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" /> Hybrid Vectorization in Progress
              </span>
              <span className="text-xs font-mono shrink-0">{taskQuery.data?.progress || 0}%</span>
            </div>
            <div className="w-full bg-[#D1D1D6] h-1">
              <div
                className="bg-[#000000] h-1 transition-all duration-500 ease-out"
                style={{ width: `${taskQuery.data?.progress || 0}%` }}
              />
            </div>
            <p className="text-[9px] text-[#666666] uppercase tracking-widest break-all">
              Task ID: {activeTaskId}
            </p>
          </div>
        )}

        {isReady && (
          <div className="p-4 bg-[#E6F4E6] border border-[#B3E6B3] flex items-start sm:items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#008800] shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <p className="text-xs font-bold text-[#008800]">Document Indexed Successfully</p>
              <p className="text-[10px] text-[#008800]">
                The hybrid retrieval engine is ready for queries.
              </p>
            </div>
          </div>
        )}

        {taskQuery.data?.status === "FAILED" && (
          <div className="p-4 bg-[#FFF0F0] border border-[#FFCCCC] flex items-start sm:items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-[#CC0000] shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <p className="text-xs font-bold text-[#CC0000]">Vectorization Failed</p>
              <p className="text-[10px] text-[#CC0000] break-words">
                {taskQuery.data.error || "An unknown engine error occurred."}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* STEP 2: QUERY ENGINE */}
      <div
        className={`bg-[#FFFFFF] border border-[#D1D1D6] p-4 sm:p-6 shadow-sm transition-opacity ${
          !isReady ? "opacity-50 pointer-events-none" : "opacity-100"
        }`}
      >
        <h2 className="text-xs font-bold uppercase tracking-widest text-[#000000] mb-4 flex items-center gap-2">
          <Search className="w-4 h-4 shrink-0" /> Multi-Agent Query Interface
        </h2>

        <form onSubmit={handleQuery} className="flex flex-col sm:flex-row gap-2 mb-6">
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="e.g., What are the liability limitations under section 4?"
            className="flex-1 min-w-0 border border-[#D1D1D6] bg-[#FAFAFA] px-3.5 sm:px-4 py-2.5 text-[16px] sm:text-xs text-[#000000] focus:outline-none focus:border-[#000000] transition-colors"
          />
          <button
            type="submit"
            disabled={analyzeMutation.isPending || !queryInput}
            className="w-full sm:w-auto bg-[#000000] text-[#FFFFFF] px-6 py-3 sm:py-2.5 text-[10px] font-bold uppercase tracking-widest disabled:opacity-50 hover:bg-[#333333] transition-colors shrink-0"
          >
            {analyzeMutation.isPending ? "Synthesizing..." : "Run Analysis"}
          </button>
        </form>

        {analyzeMutation.data && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <div className="p-4 sm:p-5 bg-[#FAFAFA] border border-[#EBEBEF]">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#666666] mb-2">
                Synthesized Answer
              </h3>
              <p className="text-sm leading-relaxed text-[#000000] break-words">
                {analyzeMutation.data.answer}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#666666]">
                Grounding Sources &amp; Trace
              </h3>
              <div className="flex flex-wrap gap-2 mb-3">
                {analyzeMutation.data.agent_trace.map((node, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest text-[#000000] bg-[#F4F4F6] px-2 py-1 border border-[#D1D1D6]"
                  >
                    {i > 0 && <ChevronRight className="w-3 h-3 text-[#999999]" />}
                    {node}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {analyzeMutation.data.sources.map((source, i) => (
                  <div key={i} className="p-3 border border-[#EBEBEF] text-xs min-w-0">
                    <div className="flex justify-between items-center gap-2 mb-1.5 pb-1.5 border-b border-[#EBEBEF]">
                      <span className="font-bold text-[#000000] truncate">{source.document_id}</span>
                      <span className="text-[9px] text-[#008800] font-bold bg-[#E6F4E6] px-1.5 py-0.5 shrink-0">
                        {(source.confidence_score * 100).toFixed(1)}% Match
                      </span>
                    </div>
                    <p className="text-[#666666] line-clamp-3 leading-relaxed break-words">
                      &quot;{source.snippet}&quot;
                    </p>
                    <p className="text-[9px] text-[#999999] mt-2 uppercase tracking-widest">
                      Page {source.page_number}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}