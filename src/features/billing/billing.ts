// Paiement unique par saison fiscale, par Stripe Checkout. Le dossier et son calcul restent gratuits.
import { and, eq, gt, isNotNull, isNull } from "drizzle-orm";
import { cache } from "react";
import Stripe from "stripe";

import { WITHDRAWAL_DAYS } from "@/config/limits";
import { seller } from "@/config/seller";
import { db } from "@/db";
import { purchase } from "@/db/app-schema";
import { user } from "@/db/auth-schema";
import { TAX_YEARS } from "@/features/tax-engine/tax-years";

import { sendWithdrawalReceipt, sendPurchaseConfirmation } from "./emails";
import {
  type Order,
  cancelOrder,
  listExpiredOrders,
  deleteOrder,
  holdOrder,
  countSeatsLeft,
} from "./orders";
import { paidPurchase } from "./paid-purchase";

const vaultKey = process.env.STRIPE_SECRET_KEY ?? "";
export const PRICE_ID = process.env.STRIPE_PRO_PRICE_ID ?? "";
// Prix de lancement, réservé aux premiers acheteurs. Vide : pas d'offre.
export const EARLY_PRICE_ID = process.env.STRIPE_EARLY_PRICE_ID ?? "";
export const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? "";

// La saison en vente : la plus récente du moteur de calcul
export const CURRENT_SEASON = TAX_YEARS[0];

// Sans les trois valeurs Stripe, rien n'est payant et tout reste ouvert.
// Avec une clé réelle, il faut aussi toutes les mentions obligatoires du vendeur (lib/vendeur.ts).
export const billingEnabled =
  !!(vaultKey && PRICE_ID && WEBHOOK_SECRET) && (vaultKey.includes("_test_") || seller.complete);

export const stripe = new Stripe(vaultKey || "sk_absente", {
  timeout: 5_000,
  maxNetworkRetries: 1,
});

// cache : l'en-tête et la page posent la même question pendant un même rendu
export const getPurchase = cache(
  async (userId: string) =>
    (
      await db
        .select()
        .from(purchase)
        .where(and(eq(purchase.userId, userId), eq(purchase.season, CURRENT_SEASON)))
    )[0],
);
export async function hasPlusAccess(userId: string) {
  if (!billingEnabled) return true;
  const a = await getPurchase(userId);
  return !!a && !a.withdrawnAt;
}

// Ce qu'une page doit savoir pour ouvrir une fonction ou proposer Plus. soutien : prix de lancement, pour qui n'a pas Plus, tant qu'il reste des places.
// remise : en %, arrondie vers le bas pour ne jamais annoncer plus que la vraie.
export type Offer = {
  hasAccess: boolean;
  price: string | null;
  earlySupporter: { price: string; seatsLeft: number; discount: number } | null;
};
// cache : le bandeau et la page affichent le même nombre de places
export const getOffer = cache(async (userId: string | undefined): Promise<Offer> => {
  const hasAccess = !!userId && (await hasPlusAccess(userId));
  if (!billingEnabled) return { hasAccess, price: null, earlySupporter: null };
  if (EARLY_PRICE_ID) void settleExpiredOrders(); // sans attendre : la page suivante aura le compte à jour
  const [price, earlyPrice, seatsLeft] = await Promise.all([
    getPrice(PRICE_ID),
    EARLY_PRICE_ID ? getPrice(EARLY_PRICE_ID) : null,
    EARLY_PRICE_ID ? countSeatsLeft(CURRENT_SEASON, userId) : 0,
  ]);
  const discount = price && earlyPrice ? Math.floor((1 - earlyPrice.cents / price.cents) * 100) : 0;
  return {
    hasAccess,
    price: price?.text ?? null,
    earlySupporter:
      !hasAccess && earlyPrice && discount > 0 && seatsLeft > 0
        ? { price: earlyPrice.text, seatsLeft, discount }
        : null,
  };
});

// Appelée par le webhook et par la page de retour, dans n'importe quel ordre. false : pas payé, ou remboursé.
// L'état est toujours relu chez Stripe : un vieux message ou un vieux lien de retour ne rouvre rien.
export async function recordPurchase(id: string) {
  const session = await stripe.checkout.sessions.retrieve(id, {
    expand: ["payment_intent.latest_charge"],
  });
  const a = paidPurchase(session as Parameters<typeof paidPurchase>[0]);
  if (!a) {
    const { userId, season } = session.metadata ?? {};
    if (userId && season && session.status === "complete" && session.payment_status === "unpaid")
      await holdOrder(userId, season);
    return false;
  }
  const [member] = await db.select({ email: user.email }).from(user).where(eq(user.id, a.userId));
  if (!member) {
    console.error(`Stripe : ${id} payée par un compte supprimé, à rembourser`);
    return false;
  }
  const [isNew] = await db.insert(purchase).values(a).onConflictDoNothing().returning();
  if (!a.paymentId) return true;
  if (isNew) {
    if (session.amount_total !== null && session.currency)
      sendPurchaseConfirmation(
        member.email,
        isNew,
        amount(session.amount_total, session.currency),
        !!EARLY_PRICE_ID,
      );
    return true;
  }
  // Saison déjà payée autrement : ce paiement est un doublon, il est rendu aussitôt
  const [deja] = await db
    .select({ paymentId: purchase.paymentId })
    .from(purchase)
    .where(and(eq(purchase.userId, a.userId), eq(purchase.season, a.season)));
  if (deja && deja.paymentId !== a.paymentId) await refund(a.paymentId);
  return true;
}

// Ferme la page Stripe d'une commande si elle est encore ouverte, et rend la place si elle n'a pas été payée.
// C'est Stripe qui tranche, pas notre horloge : un paiement de dernière minute, ou un webhook perdu, garde sa place.
export async function settleOrder(c: Order) {
  if (c.session) {
    let s = await stripe.checkout.sessions.retrieve(c.session);
    if (s.status === "open") s = await stripe.checkout.sessions.expire(c.session);
    // « unpaid » : virement en route, enregistrerAchat garde la place
    if (
      s.status === "complete" &&
      ((await recordPurchase(c.session)) || s.payment_status === "unpaid")
    )
      return;
  }
  await deleteOrder(c.id);
}

// Un seul passage à la fois, même si plusieurs pages le demandent
let balance: Promise<void> | null = null;
export const settleExpiredOrders = () =>
  (balance ??= (async () => {
    try {
      for (const c of await listExpiredOrders(CURRENT_SEASON)) await settleOrder(c);
    } catch (e) {
      console.error("Stripe : places en attente non vérifiées, elles restent prises", e);
    } finally {
      balance = null;
    }
  })());

// Rejouable sans risque : la même clé ne rembourse qu'une fois
const refund = (paymentId: string) =>
  stripe.refunds.create({ payment_intent: paymentId }, { idempotencyKey: `refund-${paymentId}` });

// Remboursé en totalité : l'accès se ferme, la place se libère et une nouvelle page de paiement pourra s'ouvrir
export async function closePurchase(paymentId: string) {
  const [a] = await db.delete(purchase).where(eq(purchase.paymentId, paymentId)).returning();
  if (a) await cancelOrder(a.userId, a.season);
}

// Trois jours de plus que le délai annoncé : la loi le reporte quand il finit un week-end ou un jour férié
export const canWithdraw = (a: { paymentId: string | null; createdAt: Date } | undefined) =>
  !!a?.paymentId && Date.now() < a.createdAt.getTime() + (WITHDRAWAL_DAYS + 3) * 86_400_000;

// La rétractation compte dès la demande, même si Stripe ne répond pas : elle est notée et confirmée avant le remboursement.
export async function withdraw(userId: string): Promise<{ le: Date; refunded: boolean } | null> {
  const [a] = await db
    .update(purchase)
    .set({ withdrawnAt: new Date() })
    .where(
      and(
        eq(purchase.userId, userId),
        eq(purchase.season, CURRENT_SEASON),
        isNotNull(purchase.paymentId),
        isNull(purchase.withdrawnAt),
        gt(purchase.createdAt, new Date(Date.now() - (WITHDRAWAL_DAYS + 3) * 86_400_000)),
      ),
    )
    .returning();
  if (!a?.paymentId || !a.withdrawnAt) return null;
  const [{ email }] = await db.select({ email: user.email }).from(user).where(eq(user.id, userId));
  let refunded = true;
  try {
    await refund(a.paymentId);
    await closePurchase(a.paymentId);
  } catch (e) {
    refunded = false;
    console.error(`Stripe : rétractation à rembourser à la main, ${a.paymentId}`, e);
  }
  sendWithdrawalReceipt(email, a, a.withdrawnAt, refunded ? null : a.paymentId);
  return { le: a.withdrawnAt, refunded };
}

const amount = (cents: number, currency: string) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: currency,
    trailingZeroDisplay: "stripIfInteger",
  }).format(cents / 100);

// Prix affiché, lu chez Stripe pour ne jamais différer du montant débité. null : Stripe ne répond pas.
// Gardé en mémoire : il s'affiche sur toutes les pages, et le montant d'un prix Stripe ne change jamais (nouveau montant, nouvel identifiant).
const priceCache = new Map<string, { text: string; cents: number }>();
async function getPrice(id: string) {
  const cached = priceCache.get(id);
  if (cached) return cached;
  try {
    const p = await stripe.prices.retrieve(id);
    if (p.unit_amount === null) return null;
    const price = { text: amount(p.unit_amount, p.currency), cents: p.unit_amount };
    priceCache.set(id, price);
    return price;
  } catch (e) {
    console.error("Stripe : prix illisible", e);
    return null;
  }
}
