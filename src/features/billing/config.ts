// One payment per tax season. The tax file and its calculation stay free.
import { seller } from "@/config/seller";

export const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY ?? "";
export const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? "";
export const PRICE_ID = process.env.STRIPE_PRO_PRICE_ID ?? "";
/** Launch price, for the first buyers only. Empty: no launch offer. */
export const EARLY_PRICE_ID = process.env.STRIPE_EARLY_PRICE_ID ?? "";

const isTestKey = STRIPE_SECRET_KEY.includes("_test_");

const isLiveSaleBlocked = !!STRIPE_SECRET_KEY && !isTestKey && !seller.complete;
if (isLiveSaleBlocked)
  console.error(
    "Stripe: live key set, but SELLER_ADDRESS or SELLER_PHONE is missing. Nothing is for sale and Plus is open to all.",
  );

/**
 * Without the three Stripe values nothing is for sale and everything stays open.
 * A live key also requires every legal mention of the seller (config/seller.ts).
 */
export const billingEnabled =
  !!(STRIPE_SECRET_KEY && PRICE_ID && WEBHOOK_SECRET) && (isTestKey || seller.complete);
