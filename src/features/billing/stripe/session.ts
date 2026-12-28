// What a Stripe Checkout session says about a payment. Pure: the calls are in payments.ts.
import type Stripe from "stripe";

import type { Order } from "@/features/billing/orders";

/** A session retrieved with `payment_intent.latest_charge` expanded. */
export type ExpandedSession = Pick<
  Stripe.Checkout.Session,
  "status" | "payment_status" | "metadata" | "amount_total" | "currency"
> & {
  payment_intent: { id: string; latest_charge: { refunded: boolean } | null } | null;
};

export type Payment =
  | {
      state: "paid";
      /** `paymentId` is null for access given by a 100% promotion code: no payment is attached. */
      purchase: {
        userId: string;
        season: string;
        paymentId: string | null;
        earlySupporter: boolean;
      };
      total: { cents: number; currency: string } | null;
    }
  /** Bank transfer or direct debit: the page is complete, the money arrives days later. */
  | { state: "delayed"; userId: string; season: string }
  /** Not paid, or refunded. */
  | { state: "none" };

/** Written on every session, and read back below. Sessions already open at Stripe carry these keys: do not rename them. */
export const toMetadata = ({ userId, season, earlySupporter }: Order) => ({
  userId,
  season,
  earlySupporter: earlySupporter ? "1" : "",
});

/** Whose purchase it is. Null: a session this site did not open. */
export function readOwner(metadata: Stripe.Metadata | null) {
  const { userId, season } = metadata ?? {};
  return userId && season ? { userId, season } : null;
}

export function readPayment(session: ExpandedSession): Payment {
  const { status, payment_status, metadata, payment_intent: payment } = session;
  const owner = readOwner(metadata);
  if (!owner || status !== "complete") return { state: "none" };
  if (payment_status === "unpaid") return { state: "delayed", ...owner };
  // A refunded session stays "paid" all the same: only its charge tells
  if (payment?.latest_charge?.refunded) return { state: "none" };
  const { amount_total: cents, currency } = session;
  return {
    state: "paid",
    purchase: {
      ...owner,
      paymentId: payment?.id ?? null,
      // Access given by a code takes no seat at the launch price
      earlySupporter: metadata?.earlySupporter === "1" && !!payment,
    },
    total: cents !== null && currency ? { cents, currency } : null,
  };
}
