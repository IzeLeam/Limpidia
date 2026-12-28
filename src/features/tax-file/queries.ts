import { eq } from "drizzle-orm";

import { db } from "@/db";
import { taxFile } from "@/db/app-schema";
import { isRevision } from "@/db/saved-revision";

/** The member's encrypted tax file, or null before the first save. */
export async function getTaxFile(userId: string): Promise<string | null> {
  const [row] = await db
    .select({ ciphertext: taxFile.ciphertext })
    .from(taxFile)
    .where(eq(taxFile.userId, userId));
  return row?.ciphertext ?? null;
}

/** False: the saved tax file is none of those the browser knows, so it was changed elsewhere. */
export async function saveTaxFile(userId: string, ciphertext: string, replaces: string[]) {
  const saved = await db
    .insert(taxFile)
    .values({ userId, ciphertext })
    .onConflictDoUpdate({
      target: taxFile.userId,
      set: { ciphertext, updatedAt: new Date() },
      setWhere: isRevision(taxFile.ciphertext, replaces),
    })
    .returning({ userId: taxFile.userId });
  return saved.length > 0;
}
