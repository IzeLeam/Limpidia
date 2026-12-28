import { and, eq } from "drizzle-orm";
import * as z from "zod";

import { db } from "@/db";
import { scenario, taxFile, vaultKey } from "@/db/app-schema";
import { account } from "@/db/auth-schema";

import { ciphertextSchema } from "./ciphertext";
import type { VaultKey } from "./crypto";

// The server never decrypts anything: it stores what the browser encrypted and checks its shape.
// Every query is filtered by the user id of the session, never by an id sent by the browser.

export const vaultKeySchema = z.object({
  salt: z.string().regex(/^[A-Za-z0-9+/]{22}==$/),
  // Too weak, these settings would weaken the key; too strong, they would freeze the browser.
  kdf: z.object({
    algo: z.literal("argon2id"),
    m: z
      .number()
      .int()
      .min(19 * 1024)
      .max(1024 * 1024),
    t: z.number().int().min(1).max(10),
    p: z.number().int().min(1).max(4),
  }),
  wrappedKey: ciphertextSchema,
  recoveryWrappedKey: ciphertextSchema,
}) satisfies z.ZodType<VaultKey>;

export async function getVaultKey(userId: string): Promise<VaultKey | null> {
  const { salt, kdf, wrappedKey, recoveryWrappedKey } = vaultKey;
  const [row] = await db
    .select({ salt, kdf, wrappedKey, recoveryWrappedKey })
    .from(vaultKey)
    .where(eq(vaultKey.userId, userId));
  return row ?? null;
}

/** False: the member already has a key. Replacing it would make everything it encrypted unreadable. */
export async function addVaultKey(userId: string, key: VaultKey) {
  const added = await db
    .insert(vaultKey)
    .values({ userId, ...key })
    .onConflictDoNothing()
    .returning({ userId: vaultKey.userId });
  return added.length > 0;
}

/** The same key, wrapped by another secret. False: there is no key to replace. */
export async function replaceVaultKey(userId: string, key: VaultKey) {
  const replaced = await db
    .update(vaultKey)
    .set({ ...key, updatedAt: new Date() })
    .where(eq(vaultKey.userId, userId))
    .returning({ userId: vaultKey.userId });
  return replaced.length > 0;
}

/** Starting over (password forgotten, no recovery kit): the key and everything it encrypted. */
export async function deleteVault(userId: string) {
  await db.transaction(async (tx) => {
    await tx.delete(scenario).where(eq(scenario.userId, userId));
    await tx.delete(taxFile).where(eq(taxFile.userId, userId));
    await tx.delete(vaultKey).where(eq(vaultKey.userId, userId));
  });
}

/** With a password account the vault opens with that password; otherwise (Google), with a passphrase. */
export async function hasPasswordAccount(userId: string) {
  const [row] = await db
    .select({ id: account.id })
    .from(account)
    .where(and(eq(account.userId, userId), eq(account.providerId, "credential")));
  return !!row;
}
