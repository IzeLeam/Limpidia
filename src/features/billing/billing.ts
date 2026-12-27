// Paiement unique par saison fiscale, par Stripe Checkout. Le dossier et son calcul restent gratuits.
import { cache } from "react";
import { and, eq, gt, isNotNull, isNull } from "drizzle-orm";
import Stripe from "stripe";
import { db } from "@/db";
import { achat } from "@/db/app-schema";
import { user } from "@/db/auth-schema";
import { achatPaye } from "./paid-purchase";
import { type Commande, annulerCommande, commandesDepassees, effacerCommande, garderCommande, placesRestantes } from "./orders";
import { RETRACTATION_JOURS } from "@/config/limits";
import { accuserRetractation, confirmerAchat } from "./emails";
import { ANNEES } from "@/features/tax-form/model";
import { vendeur } from "@/config/seller";

const cle = process.env.STRIPE_SECRET_KEY ?? "";
export const PRIX_ID = process.env.STRIPE_PRO_PRICE_ID ?? "";
// Prix de lancement, réservé aux premiers acheteurs. Vide : pas d'offre.
export const PRIX_SOUTIEN_ID = process.env.STRIPE_SOUTIEN_PRICE_ID ?? "";
export const SECRET_WEBHOOK = process.env.STRIPE_WEBHOOK_SECRET ?? "";

// La saison en vente : la plus récente du moteur de calcul
export const SAISON = ANNEES[0];

// Sans les trois valeurs Stripe, rien n'est payant et tout reste ouvert.
// Avec une clé réelle, il faut aussi toutes les mentions obligatoires du vendeur (lib/vendeur.ts).
export const paiementActif = !!(cle && PRIX_ID && SECRET_WEBHOOK)
  && (cle.includes("_test_") || vendeur.complet);

export const stripe = new Stripe(cle || "sk_absente", { timeout: 5_000, maxNetworkRetries: 1 });

// cache : l'en-tête et la page posent la même question pendant un même rendu
export const lireAchat = cache(async (userId: string) =>
  (await db.select().from(achat).where(and(eq(achat.userId, userId), eq(achat.saison, SAISON))))[0]);
export async function aAcces(userId: string) {
  if (!paiementActif) return true;
  const a = await lireAchat(userId);
  return !!a && !a.retracteLe;
}

// Ce qu'une page doit savoir pour ouvrir une fonction ou proposer Plus. soutien : prix de lancement, pour qui n'a pas Plus, tant qu'il reste des places.
// remise : en %, arrondie vers le bas pour ne jamais annoncer plus que la vraie.
export type Offre = { acces: boolean; prix: string | null; soutien: { prix: string; restantes: number; remise: number } | null };
// cache : le bandeau et la page affichent le même nombre de places
export const lireOffre = cache(async (userId: string | undefined): Promise<Offre> => {
  const acces = !!userId && (await aAcces(userId));
  if (!paiementActif) return { acces, prix: null, soutien: null };
  if (PRIX_SOUTIEN_ID) void solderCommandes(); // sans attendre : la page suivante aura le compte à jour
  const [prix, prixSoutien, restantes] = await Promise.all([lirePrix(PRIX_ID), PRIX_SOUTIEN_ID ? lirePrix(PRIX_SOUTIEN_ID) : null, PRIX_SOUTIEN_ID ? placesRestantes(SAISON, userId) : 0]);
  const remise = prix && prixSoutien ? Math.floor((1 - prixSoutien.centimes / prix.centimes) * 100) : 0;
  return { acces, prix: prix?.texte ?? null, soutien: !acces && prixSoutien && remise > 0 && restantes > 0 ? { prix: prixSoutien.texte, restantes, remise } : null };
});

// Appelée par le webhook et par la page de retour, dans n'importe quel ordre. false : pas payé, ou remboursé.
// L'état est toujours relu chez Stripe : un vieux message ou un vieux lien de retour ne rouvre rien.
export async function enregistrerAchat(id: string) {
  const session = await stripe.checkout.sessions.retrieve(id, { expand: ["payment_intent.latest_charge"] });
  const a = achatPaye(session as Parameters<typeof achatPaye>[0]);
  if (!a) {
    const { userId, saison } = session.metadata ?? {};
    if (userId && saison && session.status === "complete" && session.payment_status === "unpaid") await garderCommande(userId, saison);
    return false;
  }
  const [membre] = await db.select({ email: user.email }).from(user).where(eq(user.id, a.userId));
  if (!membre) {
    console.error(`Stripe : ${id} payée par un compte supprimé, à rembourser`);
    return false;
  }
  const [neuf] = await db.insert(achat).values(a).onConflictDoNothing().returning();
  if (!a.paiement) return true;
  if (neuf) {
    if (session.amount_total !== null && session.currency) confirmerAchat(membre.email, neuf, montant(session.amount_total, session.currency), !!PRIX_SOUTIEN_ID);
    return true;
  }
  // Saison déjà payée autrement : ce paiement est un doublon, il est rendu aussitôt
  const [deja] = await db.select({ paiement: achat.paiement }).from(achat).where(and(eq(achat.userId, a.userId), eq(achat.saison, a.saison)));
  if (deja && deja.paiement !== a.paiement) await rembourser(a.paiement);
  return true;
}

// Ferme la page Stripe d'une commande si elle est encore ouverte, et rend la place si elle n'a pas été payée.
// C'est Stripe qui tranche, pas notre horloge : un paiement de dernière minute, ou un webhook perdu, garde sa place.
export async function solderCommande(c: Commande) {
  if (c.session) {
    let s = await stripe.checkout.sessions.retrieve(c.session);
    if (s.status === "open") s = await stripe.checkout.sessions.expire(c.session);
    // « unpaid » : virement en route, enregistrerAchat garde la place
    if (s.status === "complete" && ((await enregistrerAchat(c.session)) || s.payment_status === "unpaid")) return;
  }
  await effacerCommande(c.id);
}

// Un seul passage à la fois, même si plusieurs pages le demandent
let solde: Promise<void> | null = null;
export const solderCommandes = () => (solde ??= (async () => {
  try {
    for (const c of await commandesDepassees(SAISON)) await solderCommande(c);
  } catch (e) {
    console.error("Stripe : places en attente non vérifiées, elles restent prises", e);
  } finally {
    solde = null;
  }
})());

// Rejouable sans risque : la même clé ne rembourse qu'une fois
const rembourser = (paiement: string) => stripe.refunds.create({ payment_intent: paiement }, { idempotencyKey: `remboursement-${paiement}` });

// Remboursé en totalité : l'accès se ferme, la place se libère et une nouvelle page de paiement pourra s'ouvrir
export async function fermerAchat(paiement: string) {
  const [a] = await db.delete(achat).where(eq(achat.paiement, paiement)).returning();
  if (a) await annulerCommande(a.userId, a.saison);
}

// Trois jours de plus que le délai annoncé : la loi le reporte quand il finit un week-end ou un jour férié
export const retractable = (a: { paiement: string | null; createdAt: Date } | undefined) =>
  !!a?.paiement && Date.now() < a.createdAt.getTime() + (RETRACTATION_JOURS + 3) * 86_400_000;

// La rétractation compte dès la demande, même si Stripe ne répond pas : elle est notée et confirmée avant le remboursement.
export async function seRetracter(userId: string): Promise<{ le: Date; rembourse: boolean } | null> {
  const [a] = await db.update(achat).set({ retracteLe: new Date() })
    .where(and(eq(achat.userId, userId), eq(achat.saison, SAISON), isNotNull(achat.paiement), isNull(achat.retracteLe), gt(achat.createdAt, new Date(Date.now() - (RETRACTATION_JOURS + 3) * 86_400_000))))
    .returning();
  if (!a?.paiement || !a.retracteLe) return null;
  const [{ email }] = await db.select({ email: user.email }).from(user).where(eq(user.id, userId));
  let rembourse = true;
  try {
    await rembourser(a.paiement);
    await fermerAchat(a.paiement);
  } catch (e) {
    rembourse = false;
    console.error(`Stripe : rétractation à rembourser à la main, ${a.paiement}`, e);
  }
  accuserRetractation(email, a, a.retracteLe, rembourse ? null : a.paiement);
  return { le: a.retracteLe, rembourse };
}

const montant = (centimes: number, devise: string) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: devise, trailingZeroDisplay: "stripIfInteger" }).format(centimes / 100);

// Prix affiché, lu chez Stripe pour ne jamais différer du montant débité. null : Stripe ne répond pas.
// Gardé en mémoire : il s'affiche sur toutes les pages, et le montant d'un prix Stripe ne change jamais (nouveau montant, nouvel identifiant).
const prixLus = new Map<string, { texte: string; centimes: number }>();
async function lirePrix(id: string) {
  const lu = prixLus.get(id);
  if (lu) return lu;
  try {
    const p = await stripe.prices.retrieve(id);
    if (p.unit_amount === null) return null;
    const prix = { texte: montant(p.unit_amount, p.currency), centimes: p.unit_amount };
    prixLus.set(id, prix);
    return prix;
  } catch (e) {
    console.error("Stripe : prix illisible", e);
    return null;
  }
}
