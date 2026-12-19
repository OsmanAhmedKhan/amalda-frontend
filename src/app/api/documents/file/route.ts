import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const MAX_INLINE_FILE_BYTES = 25 * 1024 * 1024; // 25 MB safety cap for Worker 128 MB memory limit

function detectMimeType(filename: string, backendContentType: string | null): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".tif") || lower.endsWith(".tiff")) return "image/tiff";
  if (lower.endsWith(".txt") || lower.endsWith(".csv")) return "text/plain";
  if (lower.endsWith(".docx"))
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (lower.endsWith(".xlsx"))
    return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  if (lower.endsWith(".pptx"))
    return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
  return backendContentType?.split(";")[0].trim() || "application/octet-stream";
}

async function fetchExtractedPages(
  backendUrl: string,
  filename: string,
  headers: Record<string, string>,
  signal: AbortSignal
): Promise<{ pageNumber: number; text: string }[]> {
  try {
    const chunksRes = await fetch(
      `${backendUrl}/documents/${encodeURIComponent(filename)}/chunks`,
      { method: "GET", headers, cache: "no-store", signal }
    );
    if (!chunksRes.ok) return [];
    const chunksJson = await chunksRes.json();
    const rawChunks = Array.isArray(chunksJson?.chunks) ? chunksJson.chunks : [];
    const pageMap = new Map<number, string[]>();

    for (const ch of rawChunks) {
      const text =
        typeof ch === "string"
          ? ch
          : ch?.content || ch?.text || ch?.document || "";
      const meta = typeof ch === "object" && ch !== null ? ch.metadata || ch : {};
      const pageNum = Number(meta?.page_number || meta?.page || 1) || 1;
      if (text.trim()) {
        if (!pageMap.has(pageNum)) pageMap.set(pageNum, []);
        pageMap.get(pageNum)!.push(text.trim());
      }
    }

    return Array.from(pageMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([pageNumber, parts]) => ({
        pageNumber,
        text: parts.join("\n\n"),
      }));
  } catch (chunkErr) {
    console.warn("[File Proxy] Chunk preview fallback skipped:", chunkErr);
    return [];
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const filename = searchParams.get("doc");
  const isRaw = searchParams.get("raw") === "1";
  const isChunksOnly = searchParams.get("chunks") === "1";

  if (!filename) {
    return NextResponse.json({ error: "Missing document filename" }, { status: 400 });
  }

  const BACKEND_URL = (
    process.env.AMALDA_BACKEND_URL || "https://amalda-backend.onrender.com/api/v1"
  ).replace(/\/$/, "");
  const API_KEY = process.env.AMALDA_BACKEND_API_KEY;

  if (!API_KEY) {
    return NextResponse.json(
      { error: "Server configuration error: missing backend API key." },
      { status: 500 }
    );
  }

  const headers: Record<string, string> = {
    "X-API-Key": API_KEY,
  };

  try {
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

    if (userError || !user || !session?.access_token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    headers["Authorization"] = `Bearer ${session.access_token}`;
  } catch {
    return NextResponse.json({ error: "Authentication session failed" }, { status: 401 });
  }

  try {
    // Lightweight text-only mode for mobile PDF reader (zero binary/canvas RAM)
    if (isChunksOnly) {
      const extractedPages = await fetchExtractedPages(BACKEND_URL, filename, headers, req.signal);
      return NextResponse.json(
        { success: true, extractedPages },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const downloadUrl = `${BACKEND_URL}/documents/${encodeURIComponent(filename)}/download`;
    const response = await fetch(downloadUrl, {
      method: "GET",
      headers,
      cache: "no-store",
      signal: req.signal,
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`[File Proxy] Backend Fetch Error (${response.status}): ${errText}`);
      return NextResponse.json(
        { error: `Backend Error (${response.status}): ${errText}` },
        { status: response.status }
      );
    }

    const mimeType = detectMimeType(filename, response.headers.get("content-type"));

    // Stream binary directly for PDFs/images (zero Base64/JSON memory spike on mobile & Worker)
    if (isRaw) {
      const responseHeaders = new Headers({
        "Content-Type": mimeType,
        "Cache-Control": "private, no-store",
      });
      const contentLength = response.headers.get("content-length");
      if (contentLength) {
        responseHeaders.set("Content-Length", contentLength);
      }
      return new Response(response.body, {
        status: 200,
        headers: responseHeaders,
      });
    }

    const contentLength = Number(response.headers.get("content-length") || 0);
    if (contentLength > MAX_INLINE_FILE_BYTES) {
      return NextResponse.json(
        { error: "Document exceeds maximum inline preview size (25 MB)." },
        { status: 413 }
      );
    }

    const arrayBuffer = await response.arrayBuffer();
    if (arrayBuffer.byteLength > MAX_INLINE_FILE_BYTES) {
      return NextResponse.json(
        { error: "Document exceeds maximum inline preview size (25 MB)." },
        { status: 413 }
      );
    }

    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    const needsTextPreview =
      mimeType === "image/tiff" ||
      mimeType.includes("officedocument") ||
      mimeType === "text/plain";

    let extractedPages: { pageNumber: number; text: string }[] = [];

    if (mimeType === "text/plain") {
      const rawText = Buffer.from(arrayBuffer).toString("utf-8");
      extractedPages = [{ pageNumber: 1, text: rawText }];
    } else if (needsTextPreview) {
      extractedPages = await fetchExtractedPages(BACKEND_URL, filename, headers, req.signal);
    }

    return NextResponse.json(
      {
        success: true,
        fileData: base64Data,
        mimeType,
        extractedPages,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return new NextResponse(null, { status: 499 });
    }
    console.error("[File Proxy] Network/Server Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch document securely" },
      { status: 500 }
    );
  }
}
