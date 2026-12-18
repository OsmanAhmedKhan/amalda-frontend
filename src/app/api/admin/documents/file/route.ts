import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { hasValidAdminSession, ROOT_ADMIN_EMAIL } from "@/lib/admin-session";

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

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const docId = searchParams.get("id");
  const filename = searchParams.get("filename") || "document";

  if (!docId) {
    return NextResponse.json({ error: "Missing document ID" }, { status: 400 });
  }

  const sessionValid = await hasValidAdminSession();
  if (!sessionValid) {
    return NextResponse.json({ error: "Admin session expired" }, { status: 401 });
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

    if (userError || !user || user.email?.toLowerCase() !== ROOT_ADMIN_EMAIL) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    if (!session?.access_token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    headers["Authorization"] = `Bearer ${session.access_token}`;
  } catch {
    return NextResponse.json({ error: "Authentication failed" }, { status: 401 });
  }

  try {
    const downloadUrl = `${BACKEND_URL}/admin/documents/${encodeURIComponent(docId)}/download`;
    const response = await fetch(downloadUrl, {
      method: "GET",
      headers,
      cache: "no-store",
      signal: req.signal,
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        { error: `Could not load file (${response.status}): ${errText}` },
        { status: response.status }
      );
    }

    const contentLength = Number(response.headers.get("content-length") || 0);
    if (contentLength > MAX_INLINE_FILE_BYTES) {
      return NextResponse.json(
        { error: "Document exceeds maximum inline preview size (25 MB)." },
        { status: 413 }
      );
    }

    const mimeType = detectMimeType(filename, response.headers.get("content-type"));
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
      try {
        const chunksRes = await fetch(
          `${BACKEND_URL}/admin/documents/${encodeURIComponent(docId)}/chunks`,
          { method: "GET", headers, cache: "no-store", signal: req.signal }
        );
        if (chunksRes.ok) {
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

          extractedPages = Array.from(pageMap.entries())
            .sort((a, b) => a[0] - b[0])
            .map(([pageNumber, parts]) => ({
              pageNumber,
              text: parts.join("\n\n"),
            }));
        }
      } catch (chunkErr) {
        console.warn("[Admin File Proxy] Chunk preview skipped:", chunkErr);
      }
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
    console.error("[Admin File Proxy] Error:", error);
    return NextResponse.json({ error: "Failed to load document" }, { status: 500 });
  }
}
