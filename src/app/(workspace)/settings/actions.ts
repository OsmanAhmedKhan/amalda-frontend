"use server";

import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type SettingsState = {
  error?: string;
  success?: string;
  updatedAt?: number;
} | null;

export async function updateProfile(
  _prevState: SettingsState,
  formData: FormData
): Promise<SettingsState> {
  const name = (formData.get("name") as string)?.trim();
  const jobTitle = (formData.get("jobTitle") as string)?.trim() || "";
  const organization = (formData.get("organization") as string)?.trim() || "";

  if (!name || name.length < 2) {
    return { error: "Please enter a full name with at least 2 characters." };
  }

  if (!jobTitle) {
    return { error: "Job Title is required to personalize your legal workspace and reports." };
  }

  if (!organization) {
    return { error: "Company or Law Firm is required to complete your counsel profile." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    data: {
      full_name: name,
      job_title: jobTitle,
      organization,
    },
  });

  if (error) {
    return { error: error.message };
  }

  const cookieStore = await cookies();
  cookieStore.set("amalda_display_name", name, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  revalidatePath("/", "layout");
  revalidatePath("/dashboard");
  revalidatePath("/settings");

  return { success: "Your profile has been saved.", updatedAt: Date.now() };
}

export async function updatePreferences(
  _prevState: SettingsState,
  formData: FormData
): Promise<SettingsState> {
  const defaultJurisdiction = (formData.get("defaultJurisdiction") as string)?.trim() || "";
  const riskSensitivity = (formData.get("riskSensitivity") as string)?.trim() || "";
  const includeCitations = formData.get("includeCitations") === "on";

  if (!defaultJurisdiction || !riskSensitivity) {
    return { error: "Please select both a Default Country / Law and a Review Style." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    data: {
      default_jurisdiction: defaultJurisdiction,
      risk_sensitivity: riskSensitivity,
      include_citations: includeCitations,
    },
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  revalidatePath("/settings");
  revalidatePath("/analyze");

  return { success: "Your review settings have been saved.", updatedAt: Date.now() };
}

export async function updatePassword(
  _prevState: SettingsState,
  formData: FormData
): Promise<SettingsState> {
  const password = (formData.get("password") as string) || "";
  const confirmPassword = (formData.get("confirmPassword") as string) || "";

  if (password.length < 6) {
    return { error: "Your password must be at least 6 characters long." };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match. Please check both fields." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { error: error.message };
  }

  return { success: "Your password has been updated.", updatedAt: Date.now() };
}

export async function signOutAllDevices() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "global" });

  const cookieStore = await cookies();
  cookieStore.delete("amalda_display_name");

  redirect("/login");
}

export async function deleteMyAccount(
  _prevState: SettingsState,
  formData: FormData
): Promise<SettingsState> {
  const confirmation = ((formData.get("confirmation") as string) || "").trim();
  if (confirmation !== "DELETE") {
    return { error: 'Please type "DELETE" in capital letters to confirm account deletion.' };
  }

  const backendUrl = (
    process.env.AMALDA_BACKEND_URL || "https://amalda-backend.onrender.com/api/v1"
  ).replace(/\/$/, "");
  const apiKey = process.env.AMALDA_BACKEND_API_KEY;

  if (!apiKey) {
    return { error: "Account deletion is temporarily unavailable. Please contact support." };
  }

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

  if (userError || !user?.id || !session?.access_token) {
    return { error: "Your session has expired. Please sign in again." };
  }

  try {
    const res = await fetch(`${backendUrl}/account/me`, {
      method: "DELETE",
      headers: {
        "X-API-Key": apiKey,
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (!res.ok) {
      let detail = "Unable to delete your account right now. Please try again.";
      try {
        const body = await res.json();
        if (typeof body?.detail === "string") detail = body.detail;
      } catch {
        // Ignore non-JSON error body
      }
      return { error: detail };
    }
  } catch {
    return { error: "Network error while deleting your account. Please try again." };
  }

  await supabase.auth.signOut({ scope: "local" });
  const cookieStore = await cookies();
  cookieStore.delete("amalda_display_name");

  redirect("/login?deleted=1");
}
