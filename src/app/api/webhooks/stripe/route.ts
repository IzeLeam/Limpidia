import type Stripe from "stripe";
import { answerText } from "@/features/auth/api-request";
import { cancelOrder } from "@/features/billing/orders";
import { WEBHOOK_SECRET, recordPurchase, closePurchase, billingEnabled, stripe } from "@/features/billing/billing";

// Appelé par Stripe, sans session : seule la signature fait foi. Une erreur (base ou Stripe) renvoie 500, et Stripe réessaie.
export async function POST(req: Request) {
  if (!billingEnabled) return answerText(404);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", WEBHOOK_SECRET);
  } catch {
    return answerText(400, "Signature invalide.");
  }
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await recordPurchase(event.data.object.id);
      break;
    case "checkout.session.async_payment_failed": {
      const { userId, season } = event.data.object.metadata ?? {};
      if (userId && season) await cancelOrder(userId, season);
      break;
    }
    case "charge.refunded": {
      // `refunded` : remboursement total. Un geste partiel laisse l'accès ouvert.
      const { refunded, payment_intent } = event.data.object;
      if (refunded && typeof payment_intent === "string") await closePurchase(payment_intent);
    }
  }
  return answerText(200);
}
