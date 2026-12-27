// Accès aux dossiers, comparaisons et enveloppes de clé. Chaque requête est filtrée par l'utilisateur de la session :
// les appelants passent session.user.id, jamais un identifiant venu du navigateur.
// Le serveur ne déchiffre rien : il stocke des blocs chiffrés dans le navigateur (lib/coffre.ts) et en vérifie la forme.
import { and, asc, count, eq } from "drizzle-orm";
import * as z from "zod";
import { db } from "@/db";
import { account } from "@/db/auth-schema";
import { vaultKey, scenario, taxFile } from "@/db/app-schema";
import type { VaultKey } from "./crypto";
import { MAX_SCENARIOS } from "@/config/limits";

export { MAX_SCENARIOS };

// v2.<iv>.<chiffré>, en base64
const CIPHERTEXT = /^v2\.[A-Za-z0-9+/]+={0,2}\.[A-Za-z0-9+/]+={0,2}$/;
export const isCiphertext = (x: unknown): x is string => typeof x === "string" && CIPHERTEXT.test(x);
const block = z.string().regex(CIPHERTEXT);

// Des paramètres trop faibles affaibliraient la clé ; trop forts, ils bloqueraient le navigateur.
export const vaultKeySchema = z.object({
  salt: z.string().regex(/^[A-Za-z0-9+/]{22}==$/),
  kdf: z.object({
    algo: z.literal("argon2id"),
    m: z.number().int().min(19 * 1024).max(1024 * 1024),
    t: z.number().int().min(1).max(10),
    p: z.number().int().min(1).max(4),
  }),
  wrappedKey: block,
  recoveryWrappedKey: block,
}) satisfies z.ZodType<VaultKey>;

export type EncryptedScenario = { id: string; ciphertext: string };

export async function getVaultKey(userId: string): Promise<VaultKey | null> {
  const [l] = await db.select().from(vaultKey).where(eq(vaultKey.userId, userId));
  return l ? { salt: l.salt, kdf: l.kdf, wrappedKey: l.wrappedKey, recoveryWrappedKey: l.recoveryWrappedKey } : null;
}

export async function saveVaultKey(userId: string, c: VaultKey) {
  await db.insert(vaultKey).values({ userId, ...c }).onConflictDoUpdate({ target: vaultKey.userId, set: { ...c, updatedAt: new Date() } });
}

// Repartir de zéro (mot de passe oublié sans kit) : la clé et tout ce qu'elle chiffrait
export async function deleteVault(userId: string) {
  await db.transaction(async (tx) => {
    await tx.delete(scenario).where(eq(scenario.userId, userId));
    await tx.delete(taxFile).where(eq(taxFile.userId, userId));
    await tx.delete(vaultKey).where(eq(vaultKey.userId, userId));
  });
}

// La clé d'un compte avec mot de passe s'ouvre par ce mot de passe ; sinon (Google), par une phrase de chiffrement
export async function hasPasswordAccount(userId: string) {
  const [l] = await db.select({ id: account.id }).from(account)
    .where(and(eq(account.userId, userId), eq(account.providerId, "credential")));
  return !!l;
}

// null : l'utilisateur n'a encore rien enregistré
export async function getTaxFile(userId: string): Promise<string | null> {
  const [l] = await db.select({ ciphertext: taxFile.ciphertext }).from(taxFile).where(eq(taxFile.userId, userId));
  return l?.ciphertext ?? null;
}

export async function saveTaxFile(userId: string, ciphertext: string) {
  await db.insert(taxFile).values({ userId, ciphertext })
    .onConflictDoUpdate({ target: taxFile.userId, set: { ciphertext, updatedAt: new Date() } });
}

export async function listScenarios(userId: string): Promise<EncryptedScenario[]> {
  return db.select({ id: scenario.id, ciphertext: scenario.ciphertext }).from(scenario)
    .where(eq(scenario.userId, userId)).orderBy(asc(scenario.createdAt));
}

export async function getScenario(userId: string, id: string): Promise<EncryptedScenario | null> {
  const [l] = await db.select({ id: scenario.id, ciphertext: scenario.ciphertext }).from(scenario)
    .where(and(eq(scenario.id, id), eq(scenario.userId, userId)));
  return l ?? null;
}

// L'id vient du navigateur (il entre dans le contexte chiffré) : un id déjà pris est refusé, jamais écrasé.
export async function createScenario(userId: string, id: string, ciphertext: string): Promise<"created" | "limit-reached" | "id-taken"> {
  const [{ total }] = await db.select({ total: count() }).from(scenario).where(eq(scenario.userId, userId));
  if (total >= MAX_SCENARIOS) return "limit-reached";
  const created = await db.insert(scenario).values({ id, userId, ciphertext }).onConflictDoNothing().returning({ id: scenario.id });
  return created.length ? "created" : "id-taken";
}

// false : comparaison absente ou appartenant à un autre utilisateur
export async function updateScenario(userId: string, id: string, ciphertext: string) {
  const changedCount = await db.update(scenario).set({ ciphertext, updatedAt: new Date() })
    .where(and(eq(scenario.id, id), eq(scenario.userId, userId)))
    .returning({ id: scenario.id });
  return changedCount.length > 0;
}

export async function deleteScenario(userId: string, id: string) {
  const supprimees = await db.delete(scenario)
    .where(and(eq(scenario.id, id), eq(scenario.userId, userId)))
    .returning({ id: scenario.id });
  return supprimees.length > 0;
}
