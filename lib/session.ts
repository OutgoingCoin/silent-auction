import { createHash } from "node:crypto";

export const BIDDER_COOKIE = "silent_auction_bidder_id";
export const ADMIN_COOKIE = "silent_auction_admin";

export function adminSessionValue(): string {
  const password = process.env.ADMIN_PASSWORD;

  if (!password) {
    throw new Error("Missing required environment variable: ADMIN_PASSWORD");
  }

  return createHash("sha256").update(password).digest("hex");
}

export function isAdminSession(value: string | undefined): boolean {
  if (!value || !process.env.ADMIN_PASSWORD) {
    return false;
  }

  return value === adminSessionValue();
}
