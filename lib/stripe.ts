import Stripe from "stripe";

let stripeClient: Stripe | null = null;

function requireStripeSecret(): string {
  const secret = process.env.STRIPE_SECRET_KEY;

  if (!secret) {
    throw new Error("Missing required environment variable: STRIPE_SECRET_KEY");
  }

  return secret;
}

export function getStripe(): Stripe {
  if (!stripeClient) {
    stripeClient = new Stripe(requireStripeSecret(), {
      typescript: true,
    });
  }

  return stripeClient;
}

export const STRIPE_PAYMENT_CURRENCY = "aud";
