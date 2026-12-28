import { and, asc, count, eq } from "drizzle-orm";

import { MAX_SCENARIOS } from "@/config/limits";
import { db } from "@/db";
import { scenario } from "@/db/app-schema";
import { isRevision } from "@/db/saved-revision";

export type EncryptedScenario = { id: string; ciphertext: string };

const columns = { id: scenario.id, ciphertext: scenario.ciphertext };
const ownedBy = (userId: string, id: string) =>
  and(eq(scenario.id, id), eq(scenario.userId, userId));

export const listScenarios = (userId: string): Promise<EncryptedScenario[]> =>
  db
    .select(columns)
    .from(scenario)
    .where(eq(scenario.userId, userId))
    .orderBy(asc(scenario.createdAt));

export async function getScenario(userId: string, id: string): Promise<EncryptedScenario | null> {
  const [row] = await db.select(columns).from(scenario).where(ownedBy(userId, id));
  return row ?? null;
}

/** The browser picks the id, since it is part of what it encrypts: one already taken is refused, never overwritten. */
export async function createScenario(
  userId: string,
  id: string,
  ciphertext: string,
): Promise<"created" | "limit-reached" | "id-taken"> {
  const [{ total }] = await db
    .select({ total: count() })
    .from(scenario)
    .where(eq(scenario.userId, userId));
  if (total >= MAX_SCENARIOS) return "limit-reached";
  const created = await db
    .insert(scenario)
    .values({ id, userId, ciphertext })
    .onConflictDoNothing()
    .returning({ id: scenario.id });
  return created.length ? "created" : "id-taken";
}

/** False: the scenario is gone, or it was changed elsewhere since the browser read it. */
export async function updateScenario(
  userId: string,
  id: string,
  ciphertext: string,
  replaces: string[],
) {
  const updated = await db
    .update(scenario)
    .set({ ciphertext, updatedAt: new Date() })
    .where(and(ownedBy(userId, id), isRevision(scenario.ciphertext, replaces)))
    .returning({ id: scenario.id });
  return updated.length > 0;
}

/** False: no such scenario, or it belongs to someone else. */
export async function deleteScenario(userId: string, id: string) {
  const deleted = await db
    .delete(scenario)
    .where(ownedBy(userId, id))
    .returning({ id: scenario.id });
  return deleted.length > 0;
}
