import { listExpiredOrders, deleteOrder, type Order } from "./orders";
import { recordPurchase } from "./purchases";
import { CURRENT_SEASON } from "./season";
import { settlePaymentPage } from "./stripe/payments";

/**
 * Closes the payment page of an order if it is still open, and frees the seat if it was not paid.
 * Stripe decides, not our clock: a last-minute payment, or a lost webhook, keeps its seat.
 */
export async function settleOrder(order: Order) {
  if (order.session && (await isPageUsed(order.session))) return;
  await deleteOrder(order.id);
}

/** Paid, or a bank transfer on its way: recordPurchase then holds the seat. */
async function isPageUsed(sessionId: string) {
  const outcome = await settlePaymentPage(sessionId);
  if (outcome === "unused") return false;
  return (await recordPurchase(sessionId)) || outcome === "delayed";
}

let settling: Promise<void> | null = null;

/** One pass at a time, even when several pages ask for it. Never rejects. */
export function settleExpiredOrders() {
  settling ??= settleAll().finally(() => {
    settling = null;
  });
  return settling;
}

async function settleAll() {
  try {
    for (const order of await listExpiredOrders(CURRENT_SEASON)) await settleOrder(order);
  } catch (error) {
    console.error("Stripe: pending seats not checked, they stay taken", error);
  }
}
