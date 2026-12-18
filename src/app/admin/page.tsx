import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasValidAdminSession, ROOT_ADMIN_EMAIL } from "@/lib/admin-session";
import { getAdminOverviewAction } from "./actions";
import AdminConsoleClient from "./AdminConsoleClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Console",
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

export default async function AdminPage() {
  const sessionValid = await hasValidAdminSession();
  if (!sessionValid) {
    redirect("/admin/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.email?.toLowerCase() !== ROOT_ADMIN_EMAIL) {
    redirect("/admin/login");
  }

  let initialData;
  try {
    initialData = await getAdminOverviewAction();
  } catch {
    redirect("/admin/login");
  }

  return <AdminConsoleClient initialData={initialData} />;
}
