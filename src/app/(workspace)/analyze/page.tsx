import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { encodeDocumentSlug } from "@/lib/slug";
import { AnalyzeSkeleton } from "@/components/Skeleton";
import AnalysisWorkspace, { type UserAuditProfile } from "./AnalysisWorkspace";

export const metadata = {
  title: "Risk Analysis | AMALDA Legal",
};

export default async function AnalyzePage({
  searchParams,
}: {
  searchParams: Promise<{ doc?: string }>;
}) {
  const { doc } = await searchParams;

  let userProfile: UserAuditProfile = {
    fullName: "",
    jobTitle: "",
    organization: "",
    defaultJurisdiction: "India",
    riskSensitivity: "balanced",
    includeCitations: true,
  };

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      if (doc && doc.trim().length > 0) {
        const slug = encodeDocumentSlug(doc.trim(), user.id);
        redirect(`/analyze/${slug}`);
      }

      const cookieStore = await cookies();
      const customName = cookieStore.get("amalda_display_name")?.value;
      const meta = user.user_metadata || {};

      userProfile = {
        fullName: customName || meta.full_name || meta.name || "",
        jobTitle: typeof meta.job_title === "string" ? meta.job_title : "",
        organization: typeof meta.organization === "string" ? meta.organization : "",
        defaultJurisdiction:
          typeof meta.default_jurisdiction === "string" ? meta.default_jurisdiction : "India",
        riskSensitivity:
          typeof meta.risk_sensitivity === "string" ? meta.risk_sensitivity : "balanced",
        includeCitations:
          typeof meta.include_citations === "boolean" ? meta.include_citations : true,
      };
    }
  } catch (err) {
    if (err instanceof Error && err.message === "NEXT_REDIRECT") {
      throw err;
    }
  }

  return (
    <div className="w-full flex-1 flex flex-col min-w-0">
      <Suspense fallback={<AnalyzeSkeleton />}>
        <AnalysisWorkspace userProfile={userProfile} />
      </Suspense>
    </div>
  );
}
