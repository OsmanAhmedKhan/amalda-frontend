"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export async function logout() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // Suppress network errors on sign out
  }

  const cookieStore = await cookies();
  cookieStore.delete("amalda_display_name");

  redirect("/login");
}