import { and, eq, gt, isNotNull, isNull } from "drizzle-orm";

import { db } from "@/db";
import { purchase } from "@/db/app-schema";
import { getUserEmail } from "@/features/auth/user-email";

import { sendWithdrawalReceipt } from "./emails";
import { closePurchase } from "./purchases";
import { CURRENT_SEASON } from "./season";
import { refundPayment } from "./stripe/payments";
import { withdrawalCutoff } from "./withdrawal-period";

/**
 * A withdrawal counts from the request, even if Stripe does not answer: it is recorded before the refund,
 * and confirmed by email whatever happens. Null: nothing to withdraw from, or too late.
 */
export async function withdraw(userId: string) {
  const [withdrawn] = await db
    .update(purchase)
    .set({ withdrawnAt: new Date() })
    .where(
      and(
        eq(purchase.userId, userId),
        eq(purchase.season, CURRENT_SEASON),
        isNotNull(purchase.paymentId),
        isNull(purchase.withdrawnAt),
        gt(purchase.createdAt, withdrawalCutoff()),
      ),
    )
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
