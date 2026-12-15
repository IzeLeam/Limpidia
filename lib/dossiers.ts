// Accès aux dossiers et comparaisons. Chaque requête est filtrée par l'utilisateur de la session :
// les appelants passent session.user.id, jamais un identifiant venu du navigateur.
import { randomUUID } from "node:crypto";
import { and, asc, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { comparaison, dossier } from "@/db/app-schema";
import { chiffrer, dechiffrer } from "@/lib/chiffrement";
import { nettoyer, nettoyerPartiel, type Saisie } from "@/lib/fiscal/formulaire";

import { MAX_COMPARAISONS, NOM_MAX } from "@/lib/limites";

export { MAX_COMPARAISONS };

type DonneesComparaison = { nom: string; modifications: Saisie };
export type Comparaison = DonneesComparaison & { id: string; updatedAt: Date };

const contexteDossier = (userId: string) => `dossier:${userId}`;
const contexteComparaison = (userId: string, id: string) => `comparaison:${userId}:${id}`;

export const nomValide = (nom: unknown) => (typeof nom === "string" ? nom.trim().slice(0, NOM_MAX) : "");

// null : l'utilisateur n'a encore rien enregistré
export async function lireDossier(userId: string): Promise<Saisie | null> {
  const [ligne] = await db.select().from(dossier).where(eq(dossier.userId, userId));
  // nettoyer : un dossier enregistré avant l'ajout d'une case la reçoit à sa valeur par défaut
  return ligne ? nettoyer(dechiffrer(ligne.donnees, contexteDossier(userId))) : null;
}

export async function enregistrerDossier(userId: string, saisie: Saisie) {
  const donnees = chiffrer(nettoyer(saisie), contexteDossier(userId));
  await db.insert(dossier).values({ userId, donnees })
    .onConflictDoUpdate({ target: dossier.userId, set: { donnees, updatedAt: new Date() } });
}

function lireLigne(userId: string, ligne: typeof comparaison.$inferSelect): Comparaison {
  const d = dechiffrer<DonneesComparaison>(ligne.donnees, contexteComparaison(userId, ligne.id));
  return { id: ligne.id, updatedAt: ligne.updatedAt, nom: d.nom, modifications: nettoyerPartiel(d.modifications) };
}

export async function listerComparaisons(userId: string): Promise<Comparaison[]> {
  const lignes = await db.select().from(comparaison).where(eq(comparaison.userId, userId)).orderBy(asc(comparaison.createdAt));
  return lignes.map((l) => lireLigne(userId, l));
}

export async function lireComparaison(userId: string, id: string): Promise<Comparaison | null> {
  const [ligne] = await db.select().from(comparaison).where(and(eq(comparaison.id, id), eq(comparaison.userId, userId)));
  return ligne ? lireLigne(userId, ligne) : null;
}

// null : limite atteinte
export async function creerComparaison(userId: string, nom: string, modifications: Saisie): Promise<string | null> {
  const [{ total }] = await db.select({ total: count() }).from(comparaison).where(eq(comparaison.userId, userId));
  if (total >= MAX_COMPARAISONS) return null;
  const id = randomUUID();
  const donnees: DonneesComparaison = { nom: nomValide(nom) || "Comparaison", modifications: nettoyerPartiel(modifications) };
  await db.insert(comparaison).values({ id, userId, donnees: chiffrer(donnees, contexteComparaison(userId, id)) });
  return id;
}

// false : comparaison absente ou appartenant à un autre utilisateur
export async function modifierComparaison(userId: string, id: string, changement: { nom?: string; modifications?: Saisie }) {
  const actuelle = await lireComparaison(userId, id);
  if (!actuelle) return false;
  const donnees: DonneesComparaison = {
    nom: changement.nom !== undefined ? nomValide(changement.nom) || actuelle.nom : actuelle.nom,
    modifications: changement.modifications !== undefined ? nettoyerPartiel(changement.modifications) : actuelle.modifications,
  };
  await db.update(comparaison)
    .set({ donnees: chiffrer(donnees, contexteComparaison(userId, id)), updatedAt: new Date() })
    .where(and(eq(comparaison.id, id), eq(comparaison.userId, userId)));
  return true;
}

export async function supprimerComparaison(userId: string, id: string) {
  const supprimees = await db.delete(comparaison)
    .where(and(eq(comparaison.id, id), eq(comparaison.userId, userId)))
    .returning({ id: comparaison.id });
  return supprimees.length > 0;
}
