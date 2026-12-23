import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema";
import { lireRequete, reponse } from "@/lib/api";
import { PRIX_ID, SAISON, aAcces, enregistrerAchat, paiementActif, stripe } from "@/lib/paiement";
import { siteConfig } from "@/site.config";

// Ouvre une page de paiement Stripe pour le membre connecté
// shortcut: deux onglets payés donnent deux paiements, à rembourser depuis Stripe ; à bloquer si cela arrive
export async function POST(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  if (!paiementActif) return reponse(404, "Le paiement n'est pas ouvert.");
  if (await aAcces(r.userId)) return reponse(409, "Vous avez déjà Plus pour cette saison.");
  const [{ email }] = await db.select({ email: user.email }).from(user).where(eq(user.id, r.userId));
  const site = process.env.BETTER_AUTH_URL;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price: PRIX_ID, quantity: 1 }],
      customer_email: email,
      metadata: { userId: r.userId, saison: SAISON },
      locale: siteConfig.lang as "fr",
      allow_promotion_codes: true,
      success_url: `${site}/api/paiement?session={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}/tarifs`,
    });
    return Response.json({ url: session.url });
  } catch (e) {
    console.error("Stripe : ouverture du paiement impossible", e);
    return reponse(502, "Le paiement ne répond pas. Réessayez dans un instant.");
  }
}

// Retour de Stripe : l'accès s'ouvre tout de suite, sans attendre le webhook
export async function GET(req: Request) {
  let paye = false;
  try {
    paye = await enregistrerAchat(new URL(req.url).searchParams.get("session") ?? "");
  } catch (e) {
    console.error("Stripe : session de retour illisible", e);
  }
  redirect(paye ? "/comparaisons?merci=1" : "/tarifs?attente=1");
}
