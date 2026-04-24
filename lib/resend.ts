import { Resend } from "resend";

let resendClient: Resend | null = null;

function requireResendKey(): string {
  const key = process.env.RESEND_API_KEY;

  if (!key) {
    throw new Error("Missing required environment variable: RESEND_API_KEY");
  }

  return key;
}

export function getResend(): Resend {
  if (!resendClient) {
    resendClient = new Resend(requireResendKey());
  }

  return resendClient;
}

export const RESEND_FROM_EMAIL = "Silent Auction <onboarding@resend.dev>";
