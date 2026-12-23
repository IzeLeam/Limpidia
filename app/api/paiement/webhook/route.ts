import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { achat } from "@/db/app-schema";
import { reponse } from "@/lib/api";
import { SECRET_WEBHOOK, enregistrerAchat, paiementActif, stripe } from "@/lib/paiement";

// Appelé par Stripe, sans session : seule la signature fait foi. Une erreur (base ou Stripe) renvoie 500, et Stripe réessaie.
export async function POST(req: Request) {
  if (!paiementActif) return reponse(404);
  let evenement: Stripe.Event;
  try {
    evenement = stripe.webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", SECRET_WEBHOOK);
  } catch {
    return reponse(400, "Signature invalide.");
  }
  switch (evenement.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await enregistrerAchat(evenement.data.object.id);
      break;
    case "charge.refunded": {
      // `refunded` : remboursement total. Un geste partiel laisse l'accès ouvert.
      const { refunded, payment_intent } = evenement.data.object;
      if (refunded && typeof payment_intent === "string") await db.delete(achat).where(eq(achat.paiement, payment_intent));
    }
  }
  return reponse(200);
}
