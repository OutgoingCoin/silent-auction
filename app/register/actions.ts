"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { BIDDER_COOKIE } from "@/lib/session";
import { getServiceSupabase } from "@/lib/supabase";

function formValue(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function redirectWithError(message: string): never {
  redirect(`/register?error=${encodeURIComponent(message)}`);
}

export async function registerBidder(formData: FormData): Promise<void> {
  const firstName = formValue(formData, "firstName");
  const lastName = formValue(formData, "lastName");
  const email = formValue(formData, "email").toLowerCase();
  const mobile = formValue(formData, "mobile");

  if (!firstName || !lastName || !email) {
    redirectWithError("First name, last name, and email are required.");
  }

  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from("bidders")
    .insert({
      first_name: firstName,
      last_name: lastName,
      email,
      mobile: mobile || null,
    })
    .select("id")
    .single();

  if (error || !data) {
    redirectWithError(error?.message ?? "Could not register bidder.");
  }

  cookies().set(BIDDER_COOKIE, data.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  redirect("/");
}
