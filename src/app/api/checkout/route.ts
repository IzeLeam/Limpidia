import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { siteConfig } from "@/config/site";
import { db } from "@/db";
import { user } from "@/db/auth-schema";
import { readMemberRequest } from "@/features/auth/member-request";
import {
  PRICE_ID,
  EARLY_PRICE_ID,
  CURRENT_SEASON,
  recordPurchase,
  getPurchase,
  billingEnabled,
  settleOrder,
  settleExpiredOrders,
  stripe,
} from "@/features/billing/billing";
import { abandonOrder, getOrder, attachSession, openOrder } from "@/features/billing/orders";
import { errorResponse } from "@/lib/api-response";

// Ouvre une page de paiement Stripe pour le membre connecté, ou rend celle qu'il a déjà d'ouverte : pas de double paiement
export async function POST(req: Request) {
  const r = await readMemberRequest(req);
  if (r instanceof Response) return r;
  if (!billingEnabled) return errorResponse(404, "Le paiement n'est pas ouvert.");
  // Le prix que le membre vient de lire : jamais remplacé par un autre sans le lui dire
  const earlySupporter = r.body.earlySupporter === true;
  try {
    // Une seule page ouverte par membre : l'ancienne est fermée si elle est dépassée ou à l'autre prix
    const previousOrder = await getOrder(r.userId, CURRENT_SEASON);
    if (
      previousOrder &&
      !(await getPurchase(r.userId)) &&
      (previousOrder.earlySupporter !== earlySupporter ||
        previousOrder.expiresAt.getTime() < Date.now())
    )
      await settleOrder(previousOrder);
  } catch (e) {
    console.error("Stripe : ancienne page de paiement non fermée", e);
    return errorResponse(502, "Le paiement ne répond pas. Réessayez dans un instant.");
  }
  if (earlySupporter) await settleExpiredOrders();
  const purchase = await getPurchase(r.userId);
  if (purchase)
    return errorResponse(
      409,
      purchase.withdrawnAt
        ? "Votre remboursement est en cours. Réessayez une fois qu'il est terminé."
        : "Vous avez déjà Plus pour cette saison.",
    );
  const order =
    earlySupporter && !EARLY_PRICE_ID
      ? null
      : await openOrder(r.userId, CURRENT_SEASON, earlySupporter);
  if (!order)
    return errorResponse(
      409,
      "Les places au prix de lancement viennent de partir. Rechargez la page pour voir le prix actuel.",
    );
  const [{ email }] = await db
    .select({ email: user.email })
    .from(user)
    .where(eq(user.id, r.userId));
  const site = process.env.BETTER_AUTH_URL;
  try {
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        line_items: [{ price: earlySupporter ? EARLY_PRICE_ID : PRICE_ID, quantity: 1 }],
        expires_at: Math.floor(order.expiresAt.getTime() / 1000),
        customer_email: email,
        metadata: {
          userId: r.userId,
          season: CURRENT_SEASON,
          earlySupporter: earlySupporter ? "1" : "",
        },
        locale: siteConfig.lang as "fr",
        allow_promotion_codes: true,
        success_url: `${site}/api/checkout?session={CHECKOUT_SESSION_ID}`,
        cancel_url: `${site}/tarifs`,
      },
      { idempotencyKey: order.id },
    ); // même commande, même page Stripe
    // Avant de donner l'adresse : une page payable est toujours suivie. Commande annulée par un autre onglet : page fermée.
    if (!(await attachSession(order.id, session.id)).length) {
      await stripe.checkout.sessions.expire(session.id);
      return errorResponse(
        409,
        "Un paiement vient d'être ouvert dans un autre onglet. Rechargez la page.",
      );
    }
    return Response.json({ url: session.url });
  } catch (e) {
    console.error("Stripe : ouverture du paiement impossible", e);
    await abandonOrder(order.id);
    return errorResponse(502, "Le paiement ne répond pas. Réessayez dans un instant.");
  }
}

// Retour de Stripe : l'accès s'ouvre tout de suite, sans attendre le webhook
export async function GET(req: Request) {
  let paid = false;
  try {
    paid = await recordPurchase(new URL(req.url).searchParams.get("session") ?? "");
  } catch (e) {
    console.error("Stripe : session de retour illisible", e);
  }
  redirect(paid ? "/comparaisons?thanks=1" : "/tarifs?pending=1");
}
