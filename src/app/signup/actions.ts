"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import type { Provider } from "@supabase/supabase-js";

export type SignupState = {
  error?: string;
  step?: "form" | "verify";
  email?: string;
  message?: string;
} | null;

async function getSiteUrl(): Promise<string> {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin.replace(/\/$/, "");
  const host = h.get("x-forwarded-host") || h.get("host");
  const proto = h.get("x-forwarded-proto") || "https";
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

export async function registerWorkspace(
  prevState: SignupState,
  formData: FormData
): Promise<SignupState> {
  const email = (formData.get("email") as string)?.trim();
  const password = formData.get("password") as string;
  const name = (formData.get("name") as string)?.trim();

  if (!email || !password || !name) {
    return { error: "All fields are required.", step: "form" };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters.", step: "form" };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name,
      },
    },
  });

  if (error) {
    return { error: error.message, step: "form" };
  }

  if (data.session) {
    redirect("/settings?onboarding=1");
  }

  return {
    step: "verify",
    email,
    message: `We sent a 6-digit verification code to ${email}.`,
  };
}

export async function verifySignupOtp(
  prevState: SignupState,
  formData: FormData
): Promise<SignupState> {
  const email = (formData.get("email") as string)?.trim();
  const token = (formData.get("token") as string)?.replace(/\s+/g, "");

  if (!email || !token || token.length < 6) {
    return {
      step: "verify",
      email,
      error: "Please enter the complete 6-digit verification code.",
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "signup",
  });

  if (error) {
    return {
      step: "verify",
      email,
      error: error.message || "Invalid or expired verification code.",
    };
  }

  redirect("/settings?onboarding=1");
}

export async function resendSignupOtp(
  email: string
): Promise<{ error?: string; success?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: "A new 6-digit verification code has been sent." };
}

export async function signupWithProvider(formData: FormData) {
  const provider = formData.get("provider") as Provider;
  const supabase = await createClient();
  const siteUrl = await getSiteUrl();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${siteUrl}/auth/callback`,
    },
  });

  if (error) {
    redirect("/signup?error=OAuthSessionFailed");
  }

  if (data?.url) {
    redirect(data.url);
  }
}