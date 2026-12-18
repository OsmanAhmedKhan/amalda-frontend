import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import WorkspaceShell from "@/components/WorkspaceShell";
import { getDocumentsAction } from "@/app/actions/engine-actions";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const documents = await getDocumentsAction();
  const safeDocs = Array.isArray(documents) ? documents : [];

  const cookieStore = await cookies();
  const customName = cookieStore.get("amalda_display_name")?.value;

  const rawMetadata = user.user_metadata || {};
  const dbName = rawMetadata.full_name || rawMetadata.name;

  const emailPrefix = user.email ? user.email.split("@")[0].replace(/[._-]/g, " ") : "User";
  const fallbackName = emailPrefix
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  const fullName = customName || dbName || fallbackName;
  const nameParts = fullName.split(" ").filter(Boolean);
  const initials =
    nameParts.length > 1
      ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
      : fullName.substring(0, 2).toUpperCase();

  const missingSetupItems: string[] = [];
  if (typeof rawMetadata.job_title !== "string" || !rawMetadata.job_title.trim()) {
    missingSetupItems.push("Job Title");
  }
  if (typeof rawMetadata.organization !== "string" || !rawMetadata.organization.trim()) {
    missingSetupItems.push("Company or Law Firm");
  }
  if (
    typeof rawMetadata.default_jurisdiction !== "string" ||
    !rawMetadata.default_jurisdiction.trim() ||
    typeof rawMetadata.risk_sensitivity !== "string" ||
    !rawMetadata.risk_sensitivity.trim()
  ) {
    missingSetupItems.push("Default Country / Law & Review Style");
  }

  return (
    <WorkspaceShell
      initialDocuments={safeDocs}
      fullName={fullName}
      email={user.email ?? ""}
      initials={initials}
      missingSetupItems={missingSetupItems}
    >
      {children}
    </WorkspaceShell>
  );
}
