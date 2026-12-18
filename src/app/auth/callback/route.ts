import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function getRedirectBase(requestOrigin: string): string {
  if (process.env.NODE_ENV === "development") {
    return requestOrigin;
  }

  const canonical = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (canonical && canonical.startsWith("https://")) {
    return canonical;
  }

  return requestOrigin;
}

function sanitizeNextPath(rawNext: string | null): string {
  if (!rawNext) return "/dashboard";
  if (
    rawNext.startsWith("/") &&
    !rawNext.startsWith("//") &&
    !rawNext.includes("\\")
  ) {
    return rawNext;
  }
  return "/dashboard";
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const redirectBase = getRedirectBase(origin);
  const code = searchParams.get("code");
  let next = sanitizeNextPath(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Route first-time / incomplete-profile users to Settings onboarding
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const meta = user.user_metadata || {};
        const hasJobTitle =
          typeof meta.job_title === "string" && meta.job_title.trim().length > 0;
        const hasOrg =
          typeof meta.organization === "string" && meta.organization.trim().length > 0;
        const hasJurisdiction =
          typeof meta.default_jurisdiction === "string" &&
          meta.default_jurisdiction.trim().length > 0;
        const hasReviewStyle =
          typeof meta.risk_sensitivity === "string" &&
          meta.risk_sensitivity.trim().length > 0;

        if (!hasJobTitle || !hasOrg || !hasJurisdiction || !hasReviewStyle) {
          next = "/settings?onboarding=1";
        }
      }

      return NextResponse.redirect(`${redirectBase}${next}`);
    }
  }

  return NextResponse.redirect(`${redirectBase}/login?error=OAuthSessionFailed`);
}
