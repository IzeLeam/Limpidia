import { getUserEmail } from "@/features/auth/user-email";

import { EARLY_PRICE_ID } from "./config";
import { abandonOrder, attachSession, getOrder, openOrder, type Order } from "./orders";
import { getPurchase } from "./purchases";
import { CURRENT_SEASON } from "./season";
import { settleExpiredOrders, settleOrder } from "./settlement";
import { closePaymentPage, openPaymentPage } from "./stripe/payments";

/** The address of the payment page, or why there is none, written for the member. */
type Checkout = { url: string | null } | { status: 409 | 502; error: string };

const STRIPE_DOWN: Checkout = {
  status: 502,
  error: "Le paiement ne répond pas. Réessayez dans un instant.",
};
const refusal = (error: string): Checkout => ({ status: 409, error });

/**
 * Opens a Stripe payment page for the member, or gives back the one they already have open: no double payment.
 * `earlySupporter` is the price the member has just read: never replaced by another without telling them.
 */
export async function openCheckout(userId: string, earlySupporter: boolean): Promise<Checkout> {
  try {
    await closeOutdatedOrder(userId, earlySupporter);
  } catch (error) {
    console.error("Stripe: previous payment page not closed", error);
    return STRIPE_DOWN;
  }
  if (earlySupporter) await settleExpiredOrders();
  const purchase = await getPurchase(userId);
  if (purchase)
    return refusal(
      purchase.withdrawnAt
        ? "Votre remboursement est en cours. Réessayez une fois qu'il est terminé."
        : "Vous avez déjà Plus pour cette saison.",
    );
  const isOnSale = !earlySupporter || !!EARLY_PRICE_ID;
  const order = isOnSale ? await openOrder(userId, CURRENT_SEASON, earlySupporter) : null;
  if (!order)
    return refusal(
      "Les places au prix de lancement viennent de partir. Rechargez la page pour voir le prix actuel.",
    );
  return openTrackedPage(order, await getUserEmail(userId));
}

/** One open page per member: the previous one is closed if it has expired or carries the other price. */
async function closeOutdatedOrder(userId: string, earlySupporter: boolean) {
  const previous = await getOrder(userId, CURRENT_SEASON);
  if (!previous || (await getPurchase(userId))) return;
  const isOutdated =
    previous.earlySupporter !== earlySupporter || previous.expiresAt.getTime() < Date.now();
  if (isOutdated) await settleOrder(previous);
}

async function openTrackedPage(order: Order, email: string): Promise<Checkout> {
  try {
    const { sessionId, url } = await openPaymentPage(order, email);
    // Before giving the address: a page that can be paid is always tracked. Order cancelled by another tab: page closed.
    if (!(await attachSession(order.id, sessionId))) {
      await closePaymentPage(sessionId);
      return refusal("Un paiement vient d'être ouvert dans un autre onglet. Rechargez la page.");
    }
    return { url };
  } catch (error) {
    console.error("Stripe: payment page not opened", error);
    await abandonOrder(order.id);
    return STRIPE_DOWN;
  }
}
