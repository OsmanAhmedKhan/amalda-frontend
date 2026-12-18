import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { decodeDocumentSlug } from "@/lib/slug";
import { AnalyzeSkeleton } from "@/components/Skeleton";
import AnalysisWorkspace, { type UserAuditProfile } from "../AnalysisWorkspace";

export const metadata = {
  title: "Risk Analysis | AMALDA Legal",
};

export default async function AnalyzeSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const decodedFilename = decodeDocumentSlug(slug, user.id);

  if (!decodedFilename) {
    redirect("/analyze");
  }

  const cookieStore = await cookies();
  const customName = cookieStore.get("amalda_display_name")?.value;
  const meta = user.user_metadata || {};

  const userProfile: UserAuditProfile = {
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

  return (
    <div className="w-full flex-1 flex flex-col min-w-0">
      <Suspense fallback={<AnalyzeSkeleton />}>
        <AnalysisWorkspace userProfile={userProfile} initialDoc={decodedFilename} />
      </Suspense>
    </div>
  );
}
