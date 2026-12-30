import { and, eq } from "drizzle-orm";
import { cache } from "react";

import { db } from "@/db";
import { purchase } from "@/db/app-schema";
import { user } from "@/db/auth-schema";

import { billingEnabled, EARLY_PRICE_ID } from "./config";
import { sendFreeAccessConfirmation, sendPurchaseConfirmation } from "./emails";
import { cancelOrder, holdOrder } from "./orders";
import { formatPrice } from "./price";
import { CURRENT_SEASON } from "./season";
import { fetchPayment, refundPayment } from "./stripe/payments";

const isPurchaseOf = (userId: string, season: string) =>
  and(eq(purchase.userId, userId), eq(purchase.season, season));

/** The member's purchase for the season on sale. Cached: header and page ask during the same render. */
export const getPurchase = cache(async (userId: string) => {
  const found = await db.select().from(purchase).where(isPurchaseOf(userId, CURRENT_SEASON));
  return found.at(0);
});

export async function hasPlusAccess(userId: string) {
  if (!billingEnabled) return true;
  const current = await getPurchase(userId);
  return !!current && !current.withdrawnAt;
}

/** Called by the webhook and by the return page, in any order. False: not paid, or refunded. */
export async function recordPurchase(sessionId: string) {
  const payment = await fetchPayment(sessionId);
  if (payment.state === "delayed") await holdOrder(payment.userId, payment.season);
  if (payment.state !== "paid") return false;
  const { purchase: paid, total } = payment;
  const [member] = await db
    .select({ email: user.email })
    .from(user)
    .where(eq(user.id, paid.userId));
  if (!member) {
    console.error(`Stripe: ${sessionId} was paid by a deleted account, to refund`);
    return false;
  }
  const [added] = await db.insert(purchase).values(paid).onConflictDoNothing().returning();
  if (!paid.paymentId) {
    if (added) sendFreeAccessConfirmation(member.email, added.season);
    return true;
  }
  if (!added) {
    await refundDuplicate(paid.userId, paid.season, paid.paymentId);
  } else if (total) {
    const price = formatPrice(total.cents, total.currency);
    sendPurchaseConfirmation(member.email, added, price, !!EARLY_PRICE_ID);
  }
  return true;
}

/** Season already paid by another payment: this one is a duplicate, given back at once. */
async function refundDuplicate(userId: string, season: string, paymentId: string) {
  const [existing] = await db
    .select({ paymentId: purchase.paymentId })
    .from(purchase)
    .where(isPurchaseOf(userId, season));
  if (existing && existing.paymentId !== paymentId) await refundPayment(paymentId);
}

/** Refunded in full: access closes, the seat is free again and a new payment page can be opened. */
export async function closePurchase(paymentId: string) {
  const [closed] = await db.delete(purchase).where(eq(purchase.paymentId, paymentId)).returning();
  if (closed) await cancelOrder(closed.userId, closed.season);
}
