// Everything the site asks of the payment provider. The rest of the domain only knows these functions, never Stripe's types.
import { siteConfig } from "@/config/site";
import { EARLY_PRICE_ID, PRICE_ID } from "@/features/billing/config";
import type { Order } from "@/features/billing/orders";
import { siteUrl } from "@/lib/email/mailer";

import { stripe } from "./client";
import { readPayment, toMetadata, type ExpandedSession, type Payment } from "./session";

/** Null: a price without a fixed amount. */
export async function fetchPrice(priceId: string) {
  const { unit_amount: cents, currency } = await stripe.prices.retrieve(priceId);
  return cents === null ? null : { cents, currency };
}

/** Always read again from Stripe: an old message or an old return link proves nothing. */
export async function fetchPayment(sessionId: string): Promise<Payment> {
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["payment_intent.latest_charge"],
  });
  return readPayment(session as ExpandedSession);
}

/** The payment page of an order. Safe to replay: the same order gives the same page. */
export async function openPaymentPage(order: Order, email: string) {
  const { id, url } = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      line_items: [{ price: order.earlySupporter ? EARLY_PRICE_ID : PRICE_ID, quantity: 1 }],
      expires_at: Math.floor(order.expiresAt.getTime() / 1000),
      customer_email: email,
      metadata: toMetadata(order),
      locale: siteConfig.lang,
      allow_promotion_codes: true,
      success_url: `${siteUrl}/api/checkout?session={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/tarifs`,
    },
    { idempotencyKey: order.id },
  );
  return { sessionId: id, url };
}

export const closePaymentPage = (sessionId: string) => stripe.checkout.sessions.expire(sessionId);

/** Closes the page if it is still open, and tells whether the member had used it. */
export async function settlePaymentPage(sessionId: string): Promise<"unused" | "paid" | "delayed"> {
  let session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.status === "open") session = await closePaymentPage(sessionId);
  if (session.status !== "complete") return "unused";
  return session.payment_status === "unpaid" ? "delayed" : "paid";
}

/** In full. Safe to replay: the same key refunds only once. */
export const refundPayment = (paymentId: string) =>
  stripe.refunds.create({ payment_intent: paymentId }, { idempotencyKey: `refund-${paymentId}` });
