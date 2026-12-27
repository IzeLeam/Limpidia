// Pages de paiement ouvertes et places au prix de lancement. La place est réservée avant d'ouvrir la page Stripe et rendue
// quand Stripe confirme que la page est fermée sans paiement (solderCommandes, lib/paiement.ts) : c'est sa méthode pour un
// stock limité. Tant que Stripe ne répond pas, la place reste prise : on ne vend jamais la 51e.
import { randomUUID } from "node:crypto";
import { and, eq, exists, isNull, lt, ne, not, sql } from "drizzle-orm";
import { db } from "@/db";
import { achat, commande } from "@/db/app-schema";
import { PLACES_SOUTIEN } from "@/config/limits";

const DUREE = 35 * 60_000; // Stripe garde une page ouverte 30 minutes au moins

type Base = typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0];
export type Commande = typeof commande.$inferSelect;

const dejaPaye = (base: Base) =>
  exists(base.select({ un: sql`1` }).from(achat).where(and(eq(achat.userId, commande.userId), eq(achat.saison, commande.saison))));

export async function placesRestantes(saison: string, sauf = "", base: Base = db) {
  const vendues = await base.$count(achat, and(eq(achat.saison, saison), eq(achat.soutien, true)));
  const reservees = await base.$count(commande, and(
    eq(commande.saison, saison), eq(commande.soutien, true), ne(commande.userId, sauf), not(dejaPaye(base)),
  ));
  return Math.max(0, PLACES_SOUTIEN - vendues - reservees);
}

// La commande en cours du membre, ou une nouvelle. null : il ne reste plus de place au prix de lancement.
export function ouvrirCommande(userId: string, saison: string, soutien: boolean) {
  return db.transaction(async (tx) => {
    // Un membre à la fois : deux demandes simultanées ne peuvent pas prendre la même dernière place
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('commande'))`);
    const [enCours] = await tx.select().from(commande).where(and(eq(commande.userId, userId), eq(commande.saison, saison)));
    if (enCours?.soutien === soutien) return enCours;
    if (soutien && (await placesRestantes(saison, userId, tx)) === 0) return null;
    const neuve = { id: randomUUID(), soutien, expire: new Date(Date.now() + DUREE) };
    const [c] = await tx.insert(commande).values({ userId, saison, ...neuve })
      .onConflictDoUpdate({ target: [commande.userId, commande.saison], set: neuve }).returning();
    return c;
  });
}

const de = (userId: string, saison: string) => and(eq(commande.userId, userId), eq(commande.saison, saison));
export const lireCommande = async (userId: string, saison: string) => (await db.select().from(commande).where(de(userId, saison)))[0];
// Dépassées et sans achat : il reste à demander à Stripe si la page a été payée
export const commandesDepassees = (saison: string) =>
  db.select().from(commande).where(and(eq(commande.saison, saison), lt(commande.expire, new Date()), not(dejaPaye(db))));
export const noterSession = (id: string, session: string) => db.update(commande).set({ session }).where(eq(commande.id, id)).returning();
export const effacerCommande = (id: string) => db.delete(commande).where(eq(commande.id, id));
// Stripe n'a pas ouvert de page : rien à payer, sauf si un autre onglet l'a obtenue entre-temps
export const abandonnerCommande = (id: string) => db.delete(commande).where(and(eq(commande.id, id), isNull(commande.session)));
export const annulerCommande = (userId: string, saison: string) => db.delete(commande).where(de(userId, saison));
// Prélèvement ou virement : payé, mais confirmé des jours plus tard. La place attend la réponse de la banque.
export const garderCommande = (userId: string, saison: string) =>
  db.update(commande).set({ expire: new Date(Date.now() + 14 * 86_400_000) }).where(de(userId, saison));
