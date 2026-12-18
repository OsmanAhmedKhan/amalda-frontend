import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

// Force Next.js to stream SSE in real-time (No Buffering)
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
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

    const supabase = await createClient();
    const [
      {
        data: { session },
      },
      {
        data: { user },
      },
    ] = await Promise.all([supabase.auth.getSession(), supabase.auth.getUser()]);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-API-Key": API_KEY,
    };

    if (session?.access_token) {
      headers["Authorization"] = `Bearer ${session.access_token}`;
    }

    const cookieStore = await cookies();
    const customName = cookieStore.get("amalda_display_name")?.value;
    const meta = user.user_metadata || {};

    const userProfile: Record<string, unknown> = {
      full_name: customName || meta.full_name || meta.name || "",
      job_title: typeof meta.job_title === "string" ? meta.job_title : "",
      organization: typeof meta.organization === "string" ? meta.organization : "",
      default_jurisdiction:
        typeof meta.default_jurisdiction === "string" ? meta.default_jurisdiction : "India",
      risk_sensitivity:
        typeof meta.risk_sensitivity === "string" ? meta.risk_sensitivity : "balanced",
      include_citations:
        typeof meta.include_citations === "boolean" ? meta.include_citations : true,
    };

    const enrichedBody = { ...body, user_profile: userProfile };

    const response = await fetch(`${BACKEND_URL}/analyze/stream`, {
      method: "POST",
      headers,
      body: JSON.stringify(enrichedBody),
      signal: req.signal,
    });

    if (!response.ok || !response.body) {
      return NextResponse.json(
        { error: `Analysis Engine Error: ${response.statusText}` },
        { status: response.status || 502 }
      );
    }

    // Pipe the raw SSE stream directly to the browser with zero buffering
    return new Response(response.body, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return new Response(null, { status: 499 });
    }
    console.error("Streaming API Error:", error);
    return NextResponse.json(
      { error: "Failed to connect to streaming engine." },
      { status: 500 }
    );
  }
}
