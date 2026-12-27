import { eq } from "drizzle-orm";

import { db } from "@/db";
import { taxFile } from "@/db/app-schema";

/** The member's encrypted tax file, or null before the first save. */
export async function getTaxFile(userId: string): Promise<string | null> {
  const [row] = await db
    .select({ ciphertext: taxFile.ciphertext })
    .from(taxFile)
    .where(eq(taxFile.userId, userId));
  return row?.ciphertext ?? null;
}

export async function saveTaxFile(userId: string, ciphertext: string) {
  await db
    .insert(taxFile)
    .values({ userId, ciphertext })
    .onConflictDoUpdate({ target: taxFile.userId, set: { ciphertext, updatedAt: new Date() } });
}
