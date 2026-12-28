import { and, desc, eq, gt, isNotNull, isNull } from "drizzle-orm";

import { db } from "@/db";
import { purchase } from "@/db/app-schema";
import { getUserEmail } from "@/features/auth/user-email";

import { sendWithdrawalReceipt } from "./emails";
import { closePurchase } from "./purchases";
import { refundPayment } from "./stripe/payments";
import { withdrawalCutoff } from "./withdrawal-period";

/**
 * The latest purchase that can still be withdrawn from. Any season: a purchase of late December stays refundable after
 * the next season has started. Access given by a promotion code has no payment, so nothing to give back.
 */
export async function findWithdrawablePurchase(userId: string) {
  const found = await db
    .select()
    .from(purchase)
    .where(
      and(
        eq(purchase.userId, userId),
        isNotNull(purchase.paymentId),
        isNull(purchase.withdrawnAt),
        gt(purchase.createdAt, withdrawalCutoff()),
      ),
    )
    .orderBy(desc(purchase.createdAt))
    .limit(1);
  return found.at(0);
}

/**
 * A withdrawal counts from the request, even if Stripe does not answer: it is recorded before the refund,
 * and confirmed by email whatever happens. Null: nothing to withdraw from, or too late.
 */
export async function withdraw(userId: string) {
  const withdrawable = await findWithdrawablePurchase(userId);
  if (!withdrawable?.paymentId) return null;
  const [withdrawn] = await db
    .update(purchase)
    .set({ withdrawnAt: new Date() })
    .where(and(eq(purchase.paymentId, withdrawable.paymentId), isNull(purchase.withdrawnAt)))
    .returning();
  if (!withdrawn?.paymentId || !withdrawn.withdrawnAt) return null;
  const { paymentId, withdrawnAt } = withdrawn;
  const email = await getUserEmail(userId);
  const refunded = await refundAndClose(paymentId);
  sendWithdrawalReceipt(email, withdrawn, withdrawnAt, refunded ? null : paymentId);
  return { withdrawnAt, refunded };
}

/** False: the refund has to be made by hand. The receipt tells the owner. */
async function refundAndClose(paymentId: string) {
  try {
    await refundPayment(paymentId);
    await closePurchase(paymentId);
    return true;
  } catch (error) {
    console.error(`Stripe: withdrawal to refund by hand, ${paymentId}`, error);
    return false;
  }
}
