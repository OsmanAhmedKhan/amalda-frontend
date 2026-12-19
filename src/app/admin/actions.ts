"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  ROOT_ADMIN_EMAIL,
  issueAdminSessionCookie,
  clearAdminSessionCookie,
  hasValidAdminSession,
} from "@/lib/admin-session";

function getAdminBackendConfig() {
  const backendUrl = (
    process.env.AMALDA_BACKEND_URL || "https://amalda-backend.onrender.com/api/v1"
  ).replace(/\/$/, "");
  const apiKey = process.env.AMALDA_BACKEND_API_KEY;

  if (!apiKey) {
    throw new Error("Server configuration error: missing AMALDA_BACKEND_API_KEY.");
  }

  return { backendUrl, apiKey };
}

export type AdminAuthState = {
  step?: "credentials" | "otp";
  error?: string;
  message?: string;
} | null;

export interface AdminUserRecord {
  id: string;
  email: string;
  full_name: string;
  job_title: string;
  organization: string;
  default_jurisdiction: string;
  risk_sensitivity: string;
  provider: string;
  is_root_admin: boolean;
  email_confirmed: boolean;
  created_at: string | null;
  last_sign_in_at: string | null;
  document_count: number;
  thread_count: number;
}

export interface AdminDocumentRecord {
  id: number;
  user_id: string | null;
  owner_email: string;
  filename: string;
  status: string;
  error_message: string | null;
  created_at: string | null;
  deleted_at: string | null;
}

export interface AdminOverviewData {
  admin_email: string;
  stats: {
    total_users: number;
    total_documents: number;
    completed_documents: number;
    processing_documents: number;
    failed_documents: number;
    total_chunks: number;
    total_threads: number;
    total_queries: number;
  };
  users: AdminUserRecord[];
  documents: AdminDocumentRecord[];
}

export async function adminPasswordStep(
  _prevState: AdminAuthState,
  formData: FormData
): Promise<AdminAuthState> {
  const email = ((formData.get("email") as string) || "").trim().toLowerCase();
  const password = (formData.get("password") as string) || "";

  if (email !== ROOT_ADMIN_EMAIL) {
    return {
      step: "credentials",
      error: "Access denied. This console is restricted to the root administrator.",
    };
  }

  if (!password) {
    return {
      step: "credentials",
      error: "Password is required.",
    };
  }

  const supabase = await createClient();

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: ROOT_ADMIN_EMAIL,
    password,
  });

  if (signInError) {
    return {
      step: "credentials",
      error: "Invalid credentials. Please verify your password and try again.",
    };
  }

  const { error: otpError } = await supabase.auth.signInWithOtp({
    email: ROOT_ADMIN_EMAIL,
    options: { shouldCreateUser: false },
  });

  if (otpError) {
    return {
      step: "credentials",
      error: `Password verified, but failed to send OTP: ${otpError.message}`,
    };
  }

  return {
    step: "otp",
    message: `A 6-digit verification code has been sent to ${ROOT_ADMIN_EMAIL}.`,
  };
}

export async function adminVerifyOtpStep(
  _prevState: AdminAuthState,
  formData: FormData
): Promise<AdminAuthState> {
  const token = ((formData.get("token") as string) || "").replace(/\s+/g, "");

  if (token.length < 6) {
    return {
      step: "otp",
      error: "Please enter the complete 6-digit verification code.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({
    email: ROOT_ADMIN_EMAIL,
    token,
    type: "email",
  });

  if (error || !data?.user || data.user.email?.toLowerCase() !== ROOT_ADMIN_EMAIL) {
    return {
      step: "otp",
      error: error?.message || "Invalid or expired verification code.",
    };
  }

  await issueAdminSessionCookie(ROOT_ADMIN_EMAIL);
  redirect("/admin");
}

export async function adminResendOtp(): Promise<{ error?: string; success?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: ROOT_ADMIN_EMAIL,
    options: { shouldCreateUser: false },
  });

  if (error) return { error: error.message };
  return { success: `A fresh 6-digit code was sent to ${ROOT_ADMIN_EMAIL}.` };
}

export async function adminLockConsole() {
  await clearAdminSessionCookie();
  try {
    const supabase = await createClient();
    await supabase.auth.signOut({ scope: "local" });
  } catch {
    // Ignore sign-out errors during lock
  }
  revalidatePath("/admin");
  redirect("/admin/login");
}

async function getAdminBackendHeaders(): Promise<{
  backendUrl: string;
  headers: Record<string, string>;
}> {
  const sessionValid = await hasValidAdminSession();
  if (!sessionValid) {
    throw new Error("Admin session expired. Please re-authenticate.");
  }

  const { backendUrl, apiKey } = getAdminBackendConfig();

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

  if (userError || !user || user.email?.toLowerCase() !== ROOT_ADMIN_EMAIL) {
    await clearAdminSessionCookie();
    throw new Error("Root administrator verification failed.");
  }

  if (!session?.access_token) {
    await clearAdminSessionCookie();
    throw new Error("Root administrator JWT missing.");
  }

  return {
    backendUrl,
    headers: {
      "X-API-Key": apiKey,
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
    },
  };
}

export async function getAdminOverviewAction(): Promise<AdminOverviewData> {
  const { backendUrl, headers } = await getAdminBackendHeaders();
  const res = await fetch(`${backendUrl}/admin/overview`, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Admin overview error (${res.status}): ${text}`);
  }

  return res.json();
}

export async function adminHardDeleteDocumentAction(docId: number) {
  const { backendUrl, headers } = await getAdminBackendHeaders();
  const res = await fetch(`${backendUrl}/admin/documents/${docId}`, {
    method: "DELETE",
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Hard delete failed (${res.status}): ${text}`);
  }

  revalidatePath("/admin");
  return res.json();
}

export async function adminHardDeleteUserAction(userId: string) {
  const { backendUrl, headers } = await getAdminBackendHeaders();
  const res = await fetch(
    `${backendUrl}/admin/users/${encodeURIComponent(userId)}`,
    {
      method: "DELETE",
      headers,
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`User purge failed (${res.status}): ${text}`);
  }

  revalidatePath("/admin");
  return res.json();
}
