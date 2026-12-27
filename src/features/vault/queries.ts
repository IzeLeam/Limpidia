// Accès aux dossiers, comparaisons et enveloppes de clé. Chaque requête est filtrée par l'utilisateur de la session :
// les appelants passent session.user.id, jamais un identifiant venu du navigateur.
// Le serveur ne déchiffre rien : il stocke des blocs chiffrés dans le navigateur (lib/coffre.ts) et en vérifie la forme.
import { and, asc, count, eq } from "drizzle-orm";
import * as z from "zod";
import { db } from "@/db";
import { account } from "@/db/auth-schema";
import { cle, comparaison, dossier } from "@/db/app-schema";
import type { Cle } from "./crypto";
import { MAX_COMPARAISONS } from "@/config/limits";

export { MAX_COMPARAISONS };

// v2.<iv>.<chiffré>, en base64
const BLOC = /^v2\.[A-Za-z0-9+/]+={0,2}\.[A-Za-z0-9+/]+={0,2}$/;
export const blocValide = (x: unknown): x is string => typeof x === "string" && BLOC.test(x);
const bloc = z.string().regex(BLOC);

// Des paramètres trop faibles affaibliraient la clé ; trop forts, ils bloqueraient le navigateur.
export const schemaCle = z.object({
  sel: z.string().regex(/^[A-Za-z0-9+/]{22}==$/),
  kdf: z.object({
    algo: z.literal("argon2id"),
    m: z.number().int().min(19 * 1024).max(1024 * 1024),
    t: z.number().int().min(1).max(10),
    p: z.number().int().min(1).max(4),
  }),
  enveloppe: bloc,
  enveloppeSecours: bloc,
}) satisfies z.ZodType<Cle>;

export type ComparaisonChiffree = { id: string; donnees: string };

export async function lireCle(userId: string): Promise<Cle | null> {
  const [l] = await db.select().from(cle).where(eq(cle.userId, userId));
  return l ? { sel: l.sel, kdf: l.kdf, enveloppe: l.enveloppe, enveloppeSecours: l.enveloppeSecours } : null;
}

export async function enregistrerCle(userId: string, c: Cle) {
  await db.insert(cle).values({ userId, ...c }).onConflictDoUpdate({ target: cle.userId, set: { ...c, updatedAt: new Date() } });
}

// Repartir de zéro (mot de passe oublié sans kit) : la clé et tout ce qu'elle chiffrait
export async function supprimerCoffre(userId: string) {
  await db.transaction(async (tx) => {
    await tx.delete(comparaison).where(eq(comparaison.userId, userId));
    await tx.delete(dossier).where(eq(dossier.userId, userId));
    await tx.delete(cle).where(eq(cle.userId, userId));
  });
}

// La clé d'un compte avec mot de passe s'ouvre par ce mot de passe ; sinon (Google), par une phrase de chiffrement
export async function aMotDePasse(userId: string) {
  const [l] = await db.select({ id: account.id }).from(account)
    .where(and(eq(account.userId, userId), eq(account.providerId, "credential")));
  return !!l;
}

// null : l'utilisateur n'a encore rien enregistré
export async function lireDossier(userId: string): Promise<string | null> {
  const [l] = await db.select({ donnees: dossier.donnees }).from(dossier).where(eq(dossier.userId, userId));
  return l?.donnees ?? null;
}

export async function enregistrerDossier(userId: string, donnees: string) {
  await db.insert(dossier).values({ userId, donnees })
    .onConflictDoUpdate({ target: dossier.userId, set: { donnees, updatedAt: new Date() } });
}

export async function listerComparaisons(userId: string): Promise<ComparaisonChiffree[]> {
  return db.select({ id: comparaison.id, donnees: comparaison.donnees }).from(comparaison)
    .where(eq(comparaison.userId, userId)).orderBy(asc(comparaison.createdAt));
}

export async function lireComparaison(userId: string, id: string): Promise<ComparaisonChiffree | null> {
  const [l] = await db.select({ id: comparaison.id, donnees: comparaison.donnees }).from(comparaison)
    .where(and(eq(comparaison.id, id), eq(comparaison.userId, userId)));
  return l ?? null;
}

// L'id vient du navigateur (il entre dans le contexte chiffré) : un id déjà pris est refusé, jamais écrasé.
export async function creerComparaison(userId: string, id: string, donnees: string): Promise<"creee" | "limite" | "existe"> {
  const [{ total }] = await db.select({ total: count() }).from(comparaison).where(eq(comparaison.userId, userId));
  if (total >= MAX_COMPARAISONS) return "limite";
  const creees = await db.insert(comparaison).values({ id, userId, donnees }).onConflictDoNothing().returning({ id: comparaison.id });
  return creees.length ? "creee" : "existe";
}

// false : comparaison absente ou appartenant à un autre utilisateur
export async function modifierComparaison(userId: string, id: string, donnees: string) {
  const modifiees = await db.update(comparaison).set({ donnees, updatedAt: new Date() })
    .where(and(eq(comparaison.id, id), eq(comparaison.userId, userId)))
    .returning({ id: comparaison.id });
  return modifiees.length > 0;
}

export async function supprimerComparaison(userId: string, id: string) {
  const supprimees = await db.delete(comparaison)
    .where(and(eq(comparaison.id, id), eq(comparaison.userId, userId)))
    .returning({ id: comparaison.id });
  return supprimees.length > 0;
}
