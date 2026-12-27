import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/auth-schema";
import { lireRequete, reponse } from "@/features/auth/api-request";
import { abandonnerCommande, lireCommande, noterSession, ouvrirCommande } from "@/features/billing/orders";
import { PRIX_ID, PRIX_SOUTIEN_ID, SAISON, enregistrerAchat, lireAchat, paiementActif, solderCommande, solderCommandes, stripe } from "@/features/billing/billing";
import { siteConfig } from "@/config/site";

// Ouvre une page de paiement Stripe pour le membre connecté, ou rend celle qu'il a déjà d'ouverte : pas de double paiement
export async function POST(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  if (!paiementActif) return reponse(404, "Le paiement n'est pas ouvert.");
  // Le prix que le membre vient de lire : jamais remplacé par un autre sans le lui dire
  const soutien = r.corps.soutien === true;
  try {
    // Une seule page ouverte par membre : l'ancienne est fermée si elle est dépassée ou à l'autre prix
    const ancienne = await lireCommande(r.userId, SAISON);
    if (ancienne && !(await lireAchat(r.userId)) && (ancienne.soutien !== soutien || ancienne.expire.getTime() < Date.now())) await solderCommande(ancienne);
  } catch (e) {
    console.error("Stripe : ancienne page de paiement non fermée", e);
    return reponse(502, "Le paiement ne répond pas. Réessayez dans un instant.");
  }
  if (soutien) await solderCommandes();
  const achat = await lireAchat(r.userId);
  if (achat) return reponse(409, achat.retracteLe ? "Votre remboursement est en cours. Réessayez une fois qu'il est terminé." : "Vous avez déjà Plus pour cette saison.");
  const commande = soutien && !PRIX_SOUTIEN_ID ? null : await ouvrirCommande(r.userId, SAISON, soutien);
  if (!commande) return reponse(409, "Les places au prix de lancement viennent de partir. Rechargez la page pour voir le prix actuel.");
  const [{ email }] = await db.select({ email: user.email }).from(user).where(eq(user.id, r.userId));
  const site = process.env.BETTER_AUTH_URL;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price: soutien ? PRIX_SOUTIEN_ID : PRIX_ID, quantity: 1 }],
      expires_at: Math.floor(commande.expire.getTime() / 1000),
      customer_email: email,
      metadata: { userId: r.userId, saison: SAISON, soutien: soutien ? "1" : "" },
      locale: siteConfig.lang as "fr",
      allow_promotion_codes: true,
      success_url: `${site}/api/checkout?session={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}/tarifs`,
    }, { idempotencyKey: commande.id }); // même commande, même page Stripe
    // Avant de donner l'adresse : une page payable est toujours suivie. Commande annulée par un autre onglet : page fermée.
    if (!(await noterSession(commande.id, session.id)).length) {
      await stripe.checkout.sessions.expire(session.id);
      return reponse(409, "Un paiement vient d'être ouvert dans un autre onglet. Rechargez la page.");
    }
    return Response.json({ url: session.url });
  } catch (e) {
    console.error("Stripe : ouverture du paiement impossible", e);
    await abandonnerCommande(commande.id);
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
