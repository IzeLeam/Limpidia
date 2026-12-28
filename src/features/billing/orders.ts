// Payment pages in progress and seats at the launch price. A seat is held before the Stripe page opens, and given back
// once Stripe confirms that the page closed without payment (settlement.ts): this is Stripe's own method for limited
// stock. While Stripe does not answer the seat stays taken: the 51st is never sold.
import { randomUUID } from "node:crypto";

import { and, eq, exists, isNull, lt, ne, not, sql } from "drizzle-orm";

import { EARLY_SUPPORTER_SEATS } from "@/config/limits";
import { db } from "@/db";
import { order, purchase } from "@/db/app-schema";

const PAGE_LIFETIME_MS = 35 * 60_000; // Stripe keeps a page open for 30 minutes at least
const DELAYED_PAYMENT_MS = 14 * 86_400_000;

type Connection = typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0];
export type Order = typeof order.$inferSelect;

const isOrderOf = (userId: string, season: string) =>
  and(eq(order.userId, userId), eq(order.season, season));

const isAlreadyPaid = (connection: Connection) =>
  exists(
    connection
      .select({ one: sql`1` })
      .from(purchase)
      .where(and(eq(purchase.userId, order.userId), eq(purchase.season, order.season))),
  );

/** Seats left at the launch price. A member's own order does not count against them. */
export async function countSeatsLeft(
  season: string,
  exceptUserId = "",
  connection: Connection = db,
) {
  const sold = await connection.$count(
    purchase,
    and(eq(purchase.season, season), eq(purchase.earlySupporter, true)),
  );
  const held = await connection.$count(
    order,
    and(
      eq(order.season, season),
      eq(order.earlySupporter, true),
      ne(order.userId, exceptUserId),
      not(isAlreadyPaid(connection)),
    ),
  );
  return Math.max(0, EARLY_SUPPORTER_SEATS - sold - held);
}

/** The member's order in progress, or a new one. Null: no seat left at the launch price. */
export function openOrder(userId: string, season: string, earlySupporter: boolean) {
  return db.transaction(async (tx) => {
    // One member at a time: two simultaneous requests cannot take the same last seat
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('checkout_order'))`);
    const [inProgress] = await tx.select().from(order).where(isOrderOf(userId, season));
    if (inProgress?.earlySupporter === earlySupporter) return inProgress;
    if (earlySupporter && (await countSeatsLeft(season, userId, tx)) === 0) return null;
    const details = {
      id: randomUUID(),
      earlySupporter,
      expiresAt: new Date(Date.now() + PAGE_LIFETIME_MS),
    };
    const [opened] = await tx
      .insert(order)
      .values({ userId, season, ...details })
      .onConflictDoUpdate({ target: [order.userId, order.season], set: details })
      .returning();
    return opened;
  });
}

export async function getOrder(userId: string, season: string) {
  const found = await db.select().from(order).where(isOrderOf(userId, season));
  return found.at(0);
}

/** Past their time and without a purchase: Stripe still has to say whether the page was paid. */
export const listExpiredOrders = (season: string) =>
  db
    .select()
    .from(order)
    .where(and(eq(order.season, season), lt(order.expiresAt, new Date()), not(isAlreadyPaid(db))));

/** False: the order was cancelled in the meantime. */
export async function attachSession(id: string, session: string) {
  const updated = await db.update(order).set({ session }).where(eq(order.id, id)).returning();
  return updated.length > 0;
}

export const deleteOrder = (id: string) => db.delete(order).where(eq(order.id, id));

/** Stripe opened no page: nothing to pay, unless another tab got one in the meantime. */
export const abandonOrder = (id: string) =>
  db.delete(order).where(and(eq(order.id, id), isNull(order.session)));

export const cancelOrder = (userId: string, season: string) =>
  db.delete(order).where(isOrderOf(userId, season));

/** Bank transfer or direct debit: paid, but confirmed days later. The seat waits for the bank's answer. */
export const holdOrder = (userId: string, season: string) =>
  db
    .update(order)
    .set({ expiresAt: new Date(Date.now() + DELAYED_PAYMENT_MS) })
    .where(isOrderOf(userId, season));
