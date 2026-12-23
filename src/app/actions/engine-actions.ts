"use server";

import {
  UploadResponse,
  UploadActionResult,
  QueryRequest,
  QueryResponse,
} from "@/types/api";
import { createClient } from "@/lib/supabase/server";
import { encodeDocumentSlug } from "@/lib/slug";
import {
  validateUploadFile,
  SUPPORTED_FORMATS_LABEL,
  sanitizeUserErrorMessage,
} from "@/lib/file-validation";

function getBackendConfig() {
  const backendUrl = (
    process.env.AMALDA_BACKEND_URL || "https://amalda-backend.onrender.com/api/v1"
  ).replace(/\/$/, "");
  const apiKey = process.env.AMALDA_BACKEND_API_KEY;

  if (!apiKey) {
    throw new Error("Server configuration error: missing AMALDA_BACKEND_API_KEY.");
  }

  return { backendUrl, apiKey };
}

export interface TaskStatusResponse {
  task_id: string;
  status: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  result?: any;
  error?: string;
}

export interface AnalysisHistoryResponse {
  thread_id: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  messages: any[];
}

export interface PaginatedDocumentRecord {
  id?: string;
  filename: string;
  slug?: string;
  status: string;
  created_at?: string;
  error?: string | null;
  is_ready?: boolean;
}

export interface DocumentStatusCounts {
  all: number;
  completed: number;
  processing: number;
  failed: number;
}

export interface PaginatedDocumentsResponse {
  documents: PaginatedDocumentRecord[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
  counts: DocumentStatusCounts;
}

export interface GetPaginatedDocumentsParams {
  page?: number;
  pageSize?: number;
  status?: string;
  search?: string;
}

const SAMPLE_NDA_FILENAME = "AMALDA_Sample_Mutual_NDA.txt";

const SAMPLE_NDA_CONTENT = `MUTUAL NON-DISCLOSURE AND CONFIDENTIALITY AGREEMENT

This Mutual Non-Disclosure Agreement (the "Agreement") is entered into as of December 1, 2026, by and between Meridian Enterprise Holdings Ltd., a company organized under the laws of England and Wales ("Disclosing Party"), and Apex Commercial Systems Inc., a Delaware corporation ("Receiving Party").

1. Purpose
The parties wish to explore a potential commercial partnership involving enterprise software licensing and data integration (the "Purpose"). In connection with the Purpose, Disclosing Party may share proprietary technical, financial, and business information with Receiving Party.

2. Definition of Confidential Information
"Confidential Information" means any and all information disclosed by Disclosing Party to Receiving Party, whether in written, oral, electronic, or visual form, including without limitation source code, customer lists, pricing models, business plans, and any information that Disclosing Party later designates as confidential.

3. Perpetual Confidentiality Obligation
The confidentiality obligations under this Agreement shall survive termination indefinitely and shall remain in full force and effect in perpetuity until Disclosing Party provides express written notice releasing Receiving Party from all obligations hereunder, regardless of whether the underlying information qualifies as a trade secret.

4. Unilateral Modification
Disclosing Party reserves the right to amend, modify, or expand the scope of restricted Confidential Information and compliance obligations under this Agreement at any time in its sole discretion by posting updated terms on its corporate portal, without prior written notice to Receiving Party. Continued access to any shared materials constitutes binding acceptance of such changes.

5. Uncapped Indemnification and Liability
Receiving Party agrees to indemnify, defend, and hold harmless Disclosing Party and its affiliates, officers, directors, and agents from and against any and all direct, indirect, incidental, consequential, punitive, or special damages, losses, and legal fees of any kind, without financial cap or limitation, arising out of or related to any actual or alleged breach of this Agreement.

6. Non-Solicitation and Non-Compete
For a period of five (5) years following termination of discussions, Receiving Party shall not directly or indirectly solicit any customer, vendor, or employee of Disclosing Party, nor develop or market any software product that competes with Disclosing Party's enterprise platform anywhere in the world.

7. Return or Destruction of Materials
Upon written request by Disclosing Party, Receiving Party shall within twenty-four (24) hours permanently destroy all copies of Confidential Information, including automated system backups, and deliver a notarized officer's certificate confirming complete destruction.

8. Governing Law and Jurisdiction
This Agreement shall be governed by and construed in accordance with the laws of England and Wales, and the courts of London shall have exclusive jurisdiction over any dispute arising hereunder.

IN WITNESS WHEREOF, the parties have executed this Agreement as of the date first written above.

Meridian Enterprise Holdings Ltd.          Apex Commercial Systems Inc.
Authorized Signatory                       Authorized Signatory
`;

async function getAuthContext(isJson = true): Promise<{
  backendUrl: string;
  headers: Record<string, string>;
  userId: string;
}> {
  const { backendUrl, apiKey } = getBackendConfig();

  const supabase = await createClient();
  const [
    {
      data: { user },
      error: userError,
    },
    {
      data: { session },
    },
  ] = await Promise.all([supabase.auth.getUser(), supabase.auth.getSession()]);

  if (userError || !user?.id || !session?.access_token) {
    throw new Error("Unauthorized: Please sign in to continue.");
  }

  const headers: Record<string, string> = {
    "X-API-Key": apiKey,
    Authorization: `Bearer ${session.access_token}`,
  };

  if (isJson) {
    headers["Content-Type"] = "application/json";
  }

  return { backendUrl, headers, userId: user.id };
}

async function extractErrorDetail(response: Response): Promise<string> {
  if (response.status === 503) {
    return "The processing service is waking up. Please wait 30 seconds and try again.";
  }

  try {
    const body = await response.json();
    if (typeof body?.detail === "string") return body.detail;
    if (typeof body?.message === "string") return body.message;
  } catch {
    // Response was not JSON
  }

  return response.statusText || `HTTP ${response.status}`;
}

function mapUploadHttpError(
  status: number,
  detail: string
): { error: string; code: NonNullable<Extract<UploadActionResult, { ok: false }>["code"]> } {
  const lower = detail.toLowerCase();

  if (status === 415 || lower.includes("unsupported") || lower.includes("unsafe file")) {
    return {
      code: "UNSUPPORTED_FILE",
      error: `This file format is not supported. Please upload a ${SUPPORTED_FORMATS_LABEL} file.`,
    };
  }

  if (status === 413 || lower.includes("too large") || lower.includes("maximum size")) {
    return {
      code: "FILE_TOO_LARGE",
      error: "File is too large. Maximum allowed size is 10 MB.",
    };
  }

  if (status === 400 && (lower.includes("empty") || lower.includes("0 bytes"))) {
    return {
      code: "EMPTY_FILE",
      error: "This file is empty. Please upload a document with readable content.",
    };
  }

  if (status === 401 || status === 403) {
    return {
      code: "UNAUTHORIZED",
      error: "Your session has expired. Please sign in again to upload documents.",
    };
  }

  if (status === 429) {
    return {
      code: "SERVER_BUSY",
      error: "Too many uploads in a short time. Please wait a minute and try again.",
    };
  }

  if (status === 503 || status === 502 || status === 504) {
    return {
      code: "SERVER_BUSY",
      error: "The document service is waking up. Please wait 30 seconds and try again.",
    };
  }

  return {
    code: "UPLOAD_FAILED",
    error: sanitizeUserErrorMessage(
      detail,
      "Unable to upload this document right now. Please try again."
    ),
  };
}

/**
 * Enterprise-grade Server Action for document uploads.
 * NEVER throws to the client (prevents Next.js production Minified React error #441).
 * Performs full server-side validation (empty, size, extension, magic bytes) before forwarding.
 */
export async function uploadDocumentAction(
  formData: FormData
): Promise<UploadActionResult> {
  try {
    const rawEntry = formData.get("file");
    if (!(rawEntry instanceof File)) {
      return {
        ok: false,
        code: "EMPTY_FILE",
        error: "No file was received. Please select a document and try again.",
      };
    }

    // Strict Server-Side Validation (blocks direct/forged requests & mobile picker bypasses)
    const validation = await validateUploadFile(rawEntry);
    if (!validation.valid) {
      return {
        ok: false,
        code: validation.code ?? "UNSUPPORTED_FILE",
        error:
          validation.error ||
          `This file format is not supported. Please upload a ${SUPPORTED_FORMATS_LABEL} file.`,
      };
    }

    let backendUrl: string;
    let headers: Record<string, string>;
    try {
      const auth = await getAuthContext(false);
      backendUrl = auth.backendUrl;
      headers = auth.headers;
    } catch (authErr) {
      console.error("[uploadDocumentAction] Auth/config error:", authErr);
      return {
        ok: false,
        code: "UNAUTHORIZED",
        error: "Please sign in to upload documents.",
      };
    }

    // Rebuild a clean FormData payload containing only the validated file
    const forwardForm = new FormData();
    forwardForm.append("file", rawEntry, rawEntry.name);

    const response = await fetch(`${backendUrl}/documents/upload`, {
      method: "POST",
      headers,
      body: forwardForm,
    });

    if (!response.ok) {
      const detail = await extractErrorDetail(response);
      console.warn(
        `[uploadDocumentAction] Backend rejected upload (${response.status}): ${detail}`
      );
      const mapped = mapUploadHttpError(response.status, detail);
      return {
        ok: false,
        code: mapped.code,
        error: mapped.error,
      };
    }

    const data: UploadResponse = await response.json();
    return { ok: true, data };
  } catch (err) {
    console.error("[uploadDocumentAction] Unexpected upload failure:", err);
    return {
      ok: false,
      code: "UPLOAD_FAILED",
      error: "We could not complete your upload due to a network or server issue. Please try again.",
    };
  }
}

export async function loadSampleNdaAction(): Promise<{
  filename: string;
  slug?: string;
  response: UploadResponse;
}> {
  const { backendUrl, headers, userId } = await getAuthContext(false);
  const formData = new FormData();
  const blob = new Blob([SAMPLE_NDA_CONTENT], { type: "text/plain" });
  formData.append("file", blob, SAMPLE_NDA_FILENAME);

  const response = await fetch(`${backendUrl}/documents/upload`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!response.ok) {
    const detail = await extractErrorDetail(response);
    throw new Error(`Ingestion Engine Error: ${detail}`);
  }

  const data: UploadResponse = await response.json();
  const slug = encodeDocumentSlug(SAMPLE_NDA_FILENAME, userId);

  return { filename: SAMPLE_NDA_FILENAME, slug, response: data };
}

export async function checkTaskStatusAction(taskId: string): Promise<TaskStatusResponse> {
  const { backendUrl, headers } = await getAuthContext(true);
  const response = await fetch(`${backendUrl}/tasks/${encodeURIComponent(taskId)}`, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await extractErrorDetail(response);
    throw new Error(`Task Check Error: ${detail}`);
  }

  return response.json();
}

export async function runAnalysisAction(request: QueryRequest): Promise<QueryResponse> {
  const { backendUrl, headers } = await getAuthContext(true);
  const response = await fetch(`${backendUrl}/analyze`, {
    method: "POST",
    headers,
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const detail = await extractErrorDetail(response);
    throw new Error(`Analysis Engine Error: ${detail}`);
  }

  return response.json();
}

export async function getDocumentsAction() {
  try {
    const { backendUrl, headers, userId } = await getAuthContext(true);
    const response = await fetch(`${backendUrl}/documents/`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!response.ok) return [];

    const data = await response.json();

    let list: PaginatedDocumentRecord[] = [];
    if (Array.isArray(data)) list = data;
    else if (data?.documents && Array.isArray(data.documents)) list = data.documents;
    else if (data?.data && Array.isArray(data.data)) list = data.data;
    else if (data?.items && Array.isArray(data.items)) list = data.items;

    return list.map((doc) => ({
      ...doc,
      slug: doc.filename ? encodeDocumentSlug(doc.filename, userId) : undefined,
    }));
  } catch (error) {
    console.error("Backend unreachable:", error);
    return [];
  }
}

export async function getPaginatedDocumentsAction(
  params: GetPaginatedDocumentsParams = {}
): Promise<PaginatedDocumentsResponse> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 10));

  const fallback: PaginatedDocumentsResponse = {
    documents: [],
    total: 0,
    page,
    page_size: pageSize,
    total_pages: 1,
    has_next: false,
    has_prev: false,
    counts: { all: 0, completed: 0, processing: 0, failed: 0 },
  };

  try {
    const qs = new URLSearchParams();
    qs.set("page", String(page));
    qs.set("page_size", String(pageSize));
    if (params.status && params.status !== "ALL") {
      qs.set("status_filter", params.status);
    }
    if (params.search && params.search.trim()) {
      qs.set("search", params.search.trim());
    }

    const { backendUrl, headers, userId } = await getAuthContext(true);
    const response = await fetch(`${backendUrl}/documents/?${qs.toString()}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!response.ok) return fallback;

    const data = await response.json();
    const rawDocs: PaginatedDocumentRecord[] = Array.isArray(data?.documents)
      ? data.documents
      : [];
    const docs: PaginatedDocumentRecord[] = rawDocs.map((doc) => ({
      ...doc,
      slug: doc.filename ? encodeDocumentSlug(doc.filename, userId) : undefined,
    }));

    const total = typeof data?.total === "number" ? data.total : docs.length;
    const totalPages =
      typeof data?.total_pages === "number"
        ? Math.max(1, data.total_pages)
        : Math.max(1, Math.ceil(total / pageSize));

    const counts: DocumentStatusCounts = data?.counts ?? {
      all: total,
      completed: docs.filter((d) => d.status === "COMPLETED").length,
      processing: docs.filter(
        (d) => d.status === "PROCESSING" || d.status === "PENDING" || d.status === "QUEUED"
      ).length,
      failed: docs.filter((d) => d.status === "FAILED").length,
    };

    return {
      documents: docs,
      total,
      page: typeof data?.page === "number" ? data.page : page,
      page_size: typeof data?.page_size === "number" ? data.page_size : pageSize,
      total_pages: totalPages,
      has_next: Boolean(data?.has_next),
      has_prev: Boolean(data?.has_prev),
      counts,
    };
  } catch (error) {
    console.error("Paginated documents fetch failed:", error);
    return fallback;
  }
}

export async function deleteDocumentAction(filename: string) {
  const { backendUrl, headers } = await getAuthContext(true);
  const response = await fetch(`${backendUrl}/documents/${encodeURIComponent(filename)}`, {
    method: "DELETE",
    headers,
  });

  if (!response.ok) {
    const detail = await extractErrorDetail(response);
    throw new Error(`Failed to delete document: ${detail}`);
  }

  return true;
}

export async function getAnalysisHistoryAction(
  documentId: string
): Promise<AnalysisHistoryResponse> {
  if (!documentId) return { thread_id: null, messages: [] };

  try {
    const { backendUrl, headers } = await getAuthContext(true);
    const response = await fetch(
      `${backendUrl}/analyze/history?document_id=${encodeURIComponent(documentId)}`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!response.ok) return { thread_id: null, messages: [] };

    const data = await response.json();
    return {
      thread_id: data?.thread_id ?? null,
      messages: Array.isArray(data?.messages) ? data.messages : [],
    };
  } catch (error) {
    console.error("Failed to load analysis history:", error);
    return { thread_id: null, messages: [] };
  }
}
