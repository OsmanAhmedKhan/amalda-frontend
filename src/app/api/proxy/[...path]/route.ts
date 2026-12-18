import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = (
  process.env.BACKEND_API_URL || "https://amalda-backend.onrender.com"
).replace(/\/$/, "");

const API_KEY = process.env.AMALDA_BACKEND_API_KEY || "amalda_secure_api_key_2026";

async function handleProxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: pathArray } = await context.params;
    const path = pathArray.join("/");
    const searchParams = req.nextUrl.searchParams.toString();
    const url = `${BACKEND_URL}/api/${path}${searchParams ? `?${searchParams}` : ""}`;

    const headers = new Headers(req.headers);
    headers.delete("host");
    headers.delete("origin");
    headers.delete("referer");

    if (!headers.has("X-API-Key")) {
      headers.set("X-API-Key", API_KEY);
    }

    const init: RequestInit = {
      method: req.method,
      headers,
      ...(req.method !== "GET" && req.method !== "HEAD"
        ? ({ body: req.body, duplex: "half" } as unknown as RequestInit)
        : {}),
    };

    const response = await fetch(url, init);
    const data = await response.arrayBuffer();
    const responseHeaders = new Headers(response.headers);

    return new NextResponse(data, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch (error) {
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