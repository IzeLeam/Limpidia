import Stripe from "stripe";

import { STRIPE_SECRET_KEY } from "@/features/billing/config";

// The client refuses an empty key, and this file is also loaded when billing is off
export const stripe = new Stripe(STRIPE_SECRET_KEY || "sk_missing", {
  timeout: 5_000,
  maxNetworkRetries: 1,
});
