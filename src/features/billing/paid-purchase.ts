import type Stripe from "stripe";

type Session = Pick<Stripe.Checkout.Session, "status" | "payment_status" | "metadata"> & {
  payment_intent: { id: string; latest_charge: { refunded: boolean } | null } | null;
};

// L'achat que prouve une session Stripe, ou null si elle n'est pas payée (un paiement différé finit « complete » mais « unpaid »)
// ou si elle a été remboursée : elle reste pourtant « paid ». Un code promo à 100 % n'a pas de paiement attaché.
export function paidPurchase({ status, payment_status, metadata, payment_intent: p }: Session) {
  const { userId, season } = metadata ?? {};
  if (
    status !== "complete" ||
    payment_status === "unpaid" ||
    p?.latest_charge?.refunded ||
    !userId ||
    !season
  )
    return null;
  // Un accès offert par code n'occupe pas de place au prix de lancement
  return {
    userId,
    season,
    paymentId: p?.id ?? null,
    earlySupporter: metadata?.earlySupporter === "1" && !!p,
  };
}
