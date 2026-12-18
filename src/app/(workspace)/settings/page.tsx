import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import SettingsClient from "./SettingsClient";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ onboarding?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const resolvedParams = await searchParams;
  const isOnboarding = resolvedParams?.onboarding === "1";

  const cookieStore = await cookies();
  const customName = cookieStore.get("amalda_display_name")?.value;
  const meta = user.user_metadata || {};

  const emailPrefix = user.email ? user.email.split("@")[0].replace(/[._-]/g, " ") : "User";
  const fallbackName = emailPrefix
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  const fullName = customName || meta.full_name || meta.name || fallbackName;
  const jobTitle = typeof meta.job_title === "string" ? meta.job_title.trim() : "";
  const organization = typeof meta.organization === "string" ? meta.organization.trim() : "";
  const hasSavedJurisdiction =
    typeof meta.default_jurisdiction === "string" && meta.default_jurisdiction.trim().length > 0;
  const hasSavedReviewStyle =
    typeof meta.risk_sensitivity === "string" && meta.risk_sensitivity.trim().length > 0;

  const missingSetupItems: string[] = [];
  if (!jobTitle) missingSetupItems.push("Job Title");
  if (!organization) missingSetupItems.push("Company or Law Firm");
  if (!hasSavedJurisdiction || !hasSavedReviewStyle) {
    missingSetupItems.push("Default Country / Law & Review Style");
  }

  return (
    <SettingsClient
      initialData={{
        fullName,
        email: user.email ?? "",
        jobTitle,
        organization,
        defaultJurisdiction: hasSavedJurisdiction ? meta.default_jurisdiction : "India",
        riskSensitivity: hasSavedReviewStyle ? meta.risk_sensitivity : "balanced",
        includeCitations:
          typeof meta.include_citations === "boolean" ? meta.include_citations : true,
        createdAt: user.created_at ?? "",
        lastSignInAt: user.last_sign_in_at ?? "",
        userId: user.id,
        isOnboarding,
        missingSetupItems,
        hasCompletedProfile: Boolean(jobTitle && organization),
        hasCompletedPreferences: Boolean(hasSavedJurisdiction && hasSavedReviewStyle),
      }}
    />
  );
}