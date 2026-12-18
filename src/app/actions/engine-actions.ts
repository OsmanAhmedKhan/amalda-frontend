"use server";

import { UploadResponse, QueryRequest, QueryResponse } from "@/types/api";
import { createClient } from "@/lib/supabase/server";
import { encodeDocumentSlug } from "@/lib/slug";

const BACKEND_URL = (
  process.env.AMALDA_BACKEND_URL || "https://amalda-backend.onrender.com/api/v1"
).replace(/\/$/, "");

const API_KEY = process.env.AMALDA_BACKEND_API_KEY || "amalda_secure_api_key_2026";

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
  headers: Record<string, string>;
  userId: string | null;
}> {
  const headers: Record<string, string> = {
    "X-API-Key": API_KEY,
  };

  if (isJson) {
    headers["Content-Type"] = "application/json";
  }

  let userId: string | null = null;

  try {
    const supabase = await createClient();
    const [
      {
        data: { user },
      },
      {
        data: { session },
      },
    ] = await Promise.all([supabase.auth.getUser(), supabase.auth.getSession()]);

    if (user?.id) {
      userId = user.id;
    }

    if (session?.access_token) {
      headers["Authorization"] = `Bearer ${session.access_token}`;
    }
  } catch {
    // Proceed with X-API-Key if session lookup is unavailable
  }

  return { headers, userId };
}

async function getSecureHeaders(isJson = true): Promise<Record<string, string>> {
  const { headers } = await getAuthContext(isJson);
  return headers;
}

async function extractErrorDetail(response: Response): Promise<string> {
  if (response.status === 503) {
    return "Backend server is waking up or restarting on Render. Please wait 30 seconds and try again.";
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

export async function uploadDocumentAction(formData: FormData): Promise<UploadResponse> {
  const response = await fetch(`${BACKEND_URL}/documents/upload`, {
    method: "POST",
    headers: await getSecureHeaders(false),
    body: formData,
  });

  if (!response.ok) {
    const detail = await extractErrorDetail(response);
    throw new Error(`Ingestion Engine Error: ${detail}`);
  }

  return response.json();
}

export async function loadSampleNdaAction(): Promise<{
  filename: string;
  slug?: string;
  response: UploadResponse;
}> {
  const formData = new FormData();
  const blob = new Blob([SAMPLE_NDA_CONTENT], { type: "text/plain" });
  formData.append("file", blob, SAMPLE_NDA_FILENAME);

  const response = await uploadDocumentAction(formData);
  const { userId } = await getAuthContext(false);
  const slug = userId ? encodeDocumentSlug(SAMPLE_NDA_FILENAME, userId) : undefined;

  return { filename: SAMPLE_NDA_FILENAME, slug, response };
}

export async function checkTaskStatusAction(taskId: string): Promise<TaskStatusResponse> {
  const response = await fetch(`${BACKEND_URL}/tasks/${encodeURIComponent(taskId)}`, {
    method: "GET",
    headers: await getSecureHeaders(),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await extractErrorDetail(response);
    throw new Error(`Task Check Error: ${detail}`);
  }

  return response.json();
}

export async function runAnalysisAction(request: QueryRequest): Promise<QueryResponse> {
  const response = await fetch(`${BACKEND_URL}/analyze`, {
    method: "POST",
    headers: await getSecureHeaders(),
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
    const { headers, userId } = await getAuthContext(true);
    const response = await fetch(`${BACKEND_URL}/documents/`, {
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

    if (!userId) return list;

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

    const { headers, userId } = await getAuthContext(true);
    const response = await fetch(`${BACKEND_URL}/documents/?${qs.toString()}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!response.ok) return fallback;

    const data = await response.json();
    const rawDocs: PaginatedDocumentRecord[] = Array.isArray(data?.documents)
      ? data.documents
      : [];
    const docs: PaginatedDocumentRecord[] = userId
      ? rawDocs.map((doc) => ({
          ...doc,
          slug: doc.filename ? encodeDocumentSlug(doc.filename, userId) : undefined,
        }))
      : rawDocs;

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
  const response = await fetch(`${BACKEND_URL}/documents/${encodeURIComponent(filename)}`, {
    method: "DELETE",
    headers: await getSecureHeaders(),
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
    const response = await fetch(
      `${BACKEND_URL}/analyze/history?document_id=${encodeURIComponent(documentId)}`,
      {
        method: "GET",
        headers: await getSecureHeaders(),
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
