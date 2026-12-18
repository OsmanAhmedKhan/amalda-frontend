import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const rawNext = searchParams.get("next") ?? "/dashboard";
  let next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/dashboard";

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
        const hasJobTitle = typeof meta.job_title === "string" && meta.job_title.trim().length > 0;
        const hasOrg = typeof meta.organization === "string" && meta.organization.trim().length > 0;
        const hasJurisdiction =
          typeof meta.default_jurisdiction === "string" && meta.default_jurisdiction.trim().length > 0;
        const hasReviewStyle =
          typeof meta.risk_sensitivity === "string" && meta.risk_sensitivity.trim().length > 0;

        if (!hasJobTitle || !hasOrg || !hasJurisdiction || !hasReviewStyle) {
          next = "/settings?onboarding=1";
        }
      }

      const forwardedHost = request.headers.get("x-forwarded-host");
      const isLocalEnv = process.env.NODE_ENV === "development";

      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      } else {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  return NextResponse.redirect(`${origin}/login?error=OAuthSessionFailed`);
}