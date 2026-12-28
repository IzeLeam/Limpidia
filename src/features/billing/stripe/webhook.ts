import type Stripe from "stripe";

import { WEBHOOK_SECRET } from "@/features/billing/config";
import { cancelOrder } from "@/features/billing/orders";
import { closePurchase, recordPurchase } from "@/features/billing/purchases";

import { stripe } from "./client";
import { readOwner } from "./session";

/** Null: not signed by Stripe. */
export async function readStripeEvent(request: Request) {
  const signature = request.headers.get("stripe-signature") ?? "";
  try {
    return stripe.webhooks.constructEvent(await request.text(), signature, WEBHOOK_SECRET);
  } catch {
    return null;
  }
}

/** One case per event the site listens to; it must also be ticked in the Stripe dashboard. The others are ignored. */
export async function handleStripeEvent(event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await recordPurchase(event.data.object.id);
      break;
    case "checkout.session.async_payment_failed": {
      const owner = readOwner(event.data.object.metadata);
      if (owner) await cancelOrder(owner.userId, owner.season);
      break;
    }
    case "charge.refunded": {
      // `refunded` means in full. A partial gesture leaves access open.
      const { refunded, payment_intent } = event.data.object;
      if (refunded && typeof payment_intent === "string") await closePurchase(payment_intent);
      break;
    }
  }
}
