import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "content-encoding",
  "content-length",
]);

async function handleProxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  try {
    const BACKEND_URL = (
      process.env.BACKEND_API_URL || "https://amalda-backend.onrender.com"
    ).replace(/\/$/, "");
    const API_KEY = process.env.AMALDA_BACKEND_API_KEY;

    if (!API_KEY) {
      return NextResponse.json(
        { error: "Server configuration error: missing backend API key." },
        { status: 500 }
      );
    }

    const { path: pathArray } = await context.params;

    // Block path traversal and prevent relaying to admin endpoints via general proxy
    if (
      !Array.isArray(pathArray) ||
      pathArray.length === 0 ||
      pathArray.some((seg) => seg === ".." || seg === "." || seg.includes("\\")) ||
      pathArray.some((seg) => seg.toLowerCase() === "admin")
    ) {
      return NextResponse.json({ error: "Forbidden path" }, { status: 403 });
    }

    // Verify authenticated Supabase user before forwarding to backend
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

    const path = pathArray.map((seg) => encodeURIComponent(seg)).join("/");
    const searchParams = req.nextUrl.searchParams.toString();
    const url = `${BACKEND_URL}/api/${path}${searchParams ? `?${searchParams}` : ""}`;

    const headers = new Headers();
    const contentType = req.headers.get("content-type");
    const accept = req.headers.get("accept");
    if (contentType) headers.set("Content-Type", contentType);
    if (accept) headers.set("Accept", accept);

    // Strictly inject server-verified credentials
    headers.set("X-API-Key", API_KEY);
    headers.set("Authorization", `Bearer ${session.access_token}`);

    const init: RequestInit = {
      method: req.method,
      headers,
      signal: req.signal,
      ...(req.method !== "GET" && req.method !== "HEAD"
        ? ({ body: req.body, duplex: "half" } as unknown as RequestInit)
        : {}),
    };

    const response = await fetch(url, init);
    const responseHeaders = new Headers();
    response.headers.forEach((value, key) => {
      if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
        responseHeaders.set(key, value);
      }
    });
    responseHeaders.set("Cache-Control", "private, no-store");

    return new NextResponse(response.body, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return new NextResponse(null, { status: 499 });
    }
    console.error("API Proxy Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error connecting to backend" },
      { status: 500 }
    );
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const DELETE = handleProxy;
export const PATCH = handleProxy;
