export interface DocumentItem {
  filename: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  created_at: string;
  error?: string;
  total_pages?: number;
  processed_pages?: number;
  is_ready?: boolean;
}

export interface DocumentListResponse {
  total_records: number;
  skip: number;
  limit: number;
  documents: DocumentItem[];
}

export interface UploadResponse {
  filename: string;
  message: string;
  task_id?: string;
}

export type UploadActionResult =
  | {
      ok: true;
      data: UploadResponse;
    }
  | {
      ok: false;
      error: string;
      code?:
        | "UNSUPPORTED_FILE"
        | "FILE_TOO_LARGE"
        | "EMPTY_FILE"
        | "INVALID_CONTENT"
        | "UNAUTHORIZED"
        | "SERVER_BUSY"
        | "UPLOAD_FAILED";
    };

export interface TaskStatusResponse {
  task_id: string;
  status: string;
  progress?: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  result?: any;
  error?: string;
}

export interface QueryRequest {
  query: string;
  strict_mode?: boolean;
  document_ids?: string[];
}

export interface QueryResponse {
  answer: string;
  sources: {
    document_id: string;
    page_number: number;
    snippet: string;
    confidence_score: number;
  }[];
  agent_trace: string[];
}
