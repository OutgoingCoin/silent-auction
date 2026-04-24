"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminSessionValue, isAdminSession } from "@/lib/session";
import { getServiceSupabase } from "@/lib/supabase";

function formValue(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function requireAdmin() {
  if (!isAdminSession(cookies().get(ADMIN_COOKIE)?.value)) {
    redirect("/admin?error=Admin%20access%20required.");
  }
}

function redirectWithError(message: string): never {
  redirect(`/admin?error=${encodeURIComponent(message)}`);
}

export async function loginAdmin(formData: FormData): Promise<void> {
  const password = formValue(formData, "password");

  if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
    redirectWithError("Invalid admin password.");
  }

  cookies().set(ADMIN_COOKIE, adminSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  redirect("/admin");
}

export async function addItem(formData: FormData): Promise<void> {
  requireAdmin();

  const name = formValue(formData, "name");
  const description = formValue(formData, "description");
  const imageUrl = formValue(formData, "imageUrl");
  const startingBid = Number(formValue(formData, "startingBid"));
  const bidIncrement = Number(formValue(formData, "bidIncrement"));
  const reservePriceValue = formValue(formData, "reservePrice");
  const reservePrice = reservePriceValue ? Number(reservePriceValue) : null;
  const closeTimeValue = formValue(formData, "closeTime");
  const closeTime = new Date(closeTimeValue);

  if (!name) {
    redirectWithError("Item name is required.");
  }

  if (!Number.isFinite(startingBid) || startingBid < 0) {
    redirectWithError("Starting bid must be zero or greater.");
  }

  if (!Number.isFinite(bidIncrement) || bidIncrement <= 0) {
    redirectWithError("Bid increment must be greater than zero.");
  }

  if (reservePrice !== null && (!Number.isFinite(reservePrice) || reservePrice < 0)) {
    redirectWithError("Reserve price must be zero or greater.");
  }

  if (!closeTimeValue || Number.isNaN(closeTime.getTime())) {
    redirectWithError("Close time is required.");
  }

  const supabase = getServiceSupabase();
  const { error } = await supabase.from("items").insert({
    name,
    description: description || null,
    image_url: imageUrl || null,
    starting_bid: startingBid,
    bid_increment: bidIncrement,
    reserve_price: reservePrice,
    close_time: closeTime.toISOString(),
    status: "open",
    current_highest_bid: startingBid,
    current_winner_id: null,
  });

  if (error) {
    redirectWithError(error.message);
  }

  redirect("/admin?added=1");
}
