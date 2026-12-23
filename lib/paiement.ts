// Paiement unique par saison fiscale, par Stripe Checkout. Le dossier et son calcul restent gratuits.
import { and, eq } from "drizzle-orm";
import Stripe from "stripe";
import { db } from "@/db";
import { achat } from "@/db/app-schema";
import { user } from "@/db/schema";
import { achatPaye } from "@/lib/achat";
import { ANNEES } from "@/lib/fiscal/formulaire";
import { siteConfig } from "@/site.config";

const cle = process.env.STRIPE_SECRET_KEY ?? "";
export const PRIX_ID = process.env.STRIPE_PRO_PRICE_ID ?? "";
export const SECRET_WEBHOOK = process.env.STRIPE_WEBHOOK_SECRET ?? "";

// La saison en vente : la plus récente du moteur de calcul
export const SAISON = ANNEES[0];

// Sans les trois valeurs Stripe, rien n'est payant et tout reste ouvert.
// Avec une clé réelle, il faut aussi un vendeur identifié : vendre anonymement est interdit.
export const paiementActif = !!(cle && PRIX_ID && SECRET_WEBHOOK)
  && (cle.includes("_test_") || !!(siteConfig.editeur && siteConfig.contact));

export const stripe = new Stripe(cle || "sk_absente", { timeout: 5_000, maxNetworkRetries: 1 });

export async function aAcces(userId: string) {
  return !paiementActif || (await db.$count(achat, and(eq(achat.userId, userId), eq(achat.saison, SAISON)))) > 0;
}

// Appelée par le webhook et par la page de retour, dans n'importe quel ordre. false : pas payé, ou remboursé.
// L'état est toujours relu chez Stripe : un vieux message ou un vieux lien de retour ne rouvre rien.
export async function enregistrerAchat(id: string) {
  const session = await stripe.checkout.sessions.retrieve(id, { expand: ["payment_intent.latest_charge"] });
  const a = achatPaye(session as Parameters<typeof achatPaye>[0]);
  if (!a) return false;
  if (!(await db.$count(user, eq(user.id, a.userId)))) {
    console.error(`Stripe : ${id} payée par un compte supprimé, à rembourser`);
    return false;
  }
  await db.insert(achat).values(a).onConflictDoNothing();
  return true;
}

// Prix affiché, lu chez Stripe pour ne jamais différer du montant débité. null : Stripe ne répond pas.
export async function lirePrix() {
  try {
    const p = await stripe.prices.retrieve(PRIX_ID);
    return p.unit_amount === null ? null
      : new Intl.NumberFormat("fr-FR", { style: "currency", currency: p.currency }).format(p.unit_amount / 100);
  } catch (e) {
    console.error("Stripe : prix illisible", e);
    return null;
  }
}
