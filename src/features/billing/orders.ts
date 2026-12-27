// Pages de paiement ouvertes et places au prix de lancement. La place est réservée avant d'ouvrir la page Stripe et rendue
// quand Stripe confirme que la page est fermée sans paiement (solderCommandes, lib/paiement.ts) : c'est sa méthode pour un
// stock limité. Tant que Stripe ne répond pas, la place reste prise : on ne vend jamais la 51e.
import { randomUUID } from "node:crypto";

import { and, eq, exists, isNull, lt, ne, not, sql } from "drizzle-orm";

import { EARLY_SUPPORTER_SEATS } from "@/config/limits";
import { db } from "@/db";
import { purchase, order } from "@/db/app-schema";

const DURATION_MS = 35 * 60_000; // Stripe garde une page ouverte 30 minutes au moins

type Base = typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0];
export type Order = typeof order.$inferSelect;

const alreadyPaid = (base: Base) =>
  exists(
    base
      .select({ un: sql`1` })
      .from(purchase)
      .where(and(eq(purchase.userId, order.userId), eq(purchase.season, order.season))),
  );

export async function countSeatsLeft(season: string, exceptUserId = "", base: Base = db) {
  const vendues = await base.$count(
    purchase,
    and(eq(purchase.season, season), eq(purchase.earlySupporter, true)),
  );
  const reservees = await base.$count(
    order,
    and(
      eq(order.season, season),
      eq(order.earlySupporter, true),
      ne(order.userId, exceptUserId),
      not(alreadyPaid(base)),
    ),
  );
  return Math.max(0, EARLY_SUPPORTER_SEATS - vendues - reservees);
}

// La commande en cours du membre, ou une nouvelle. null : il ne reste plus de place au prix de lancement.
export function openOrder(userId: string, season: string, earlySupporter: boolean) {
  return db.transaction(async (tx) => {
    // Un membre à la fois : deux demandes simultanées ne peuvent pas prendre la même dernière place
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('checkout_order'))`);
    const [inProgress] = await tx
      .select()
      .from(order)
      .where(and(eq(order.userId, userId), eq(order.season, season)));
    if (inProgress?.earlySupporter === earlySupporter) return inProgress;
    if (earlySupporter && (await countSeatsLeft(season, userId, tx)) === 0) return null;
    const newOrder = {
      id: randomUUID(),
      earlySupporter,
      expiresAt: new Date(Date.now() + DURATION_MS),
    };
    const [c] = await tx
      .insert(order)
      .values({ userId, season, ...newOrder })
      .onConflictDoUpdate({ target: [order.userId, order.season], set: newOrder })
      .returning();
    return c;
  });
}

const de = (userId: string, season: string) =>
  and(eq(order.userId, userId), eq(order.season, season));
export const getOrder = async (userId: string, season: string) =>
  (await db.select().from(order).where(de(userId, season)))[0];
// Dépassées et sans achat : il reste à demander à Stripe si la page a été payée
export const listExpiredOrders = (season: string) =>
  db
    .select()
    .from(order)
    .where(and(eq(order.season, season), lt(order.expiresAt, new Date()), not(alreadyPaid(db))));
export const attachSession = (id: string, session: string) =>
  db.update(order).set({ session }).where(eq(order.id, id)).returning();
export const deleteOrder = (id: string) => db.delete(order).where(eq(order.id, id));
// Stripe n'a pas ouvert de page : rien à payer, sauf si un autre onglet l'a obtenue entre-temps
export const abandonOrder = (id: string) =>
  db.delete(order).where(and(eq(order.id, id), isNull(order.session)));
export const cancelOrder = (userId: string, season: string) =>
  db.delete(order).where(de(userId, season));
// Prélèvement ou virement : payé, mais confirmé des jours plus tard. La place attend la réponse de la banque.
export const holdOrder = (userId: string, season: string) =>
  db
    .update(order)
    .set({ expiresAt: new Date(Date.now() + 14 * 86_400_000) })
    .where(de(userId, season));
