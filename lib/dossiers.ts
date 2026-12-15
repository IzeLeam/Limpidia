// Accès aux dossiers et comparaisons. Chaque requête est filtrée par l'utilisateur de la session :
// les appelants passent session.user.id, jamais un identifiant venu du navigateur.
import { randomUUID } from "node:crypto";
import { and, asc, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { comparaison, dossier } from "@/db/app-schema";
import { chiffrer, dechiffrer } from "@/lib/chiffrement";
import { nettoyer, nettoyerPartiel, saison, saisonALire, vierge, type Saisie } from "@/lib/fiscal/formulaire";

import { MAX_COMPARAISONS, NOM_MAX } from "@/lib/limites";

export { MAX_COMPARAISONS };

type DonneesComparaison = { nom: string; modifications: Saisie };
export type Comparaison = DonneesComparaison & { id: string; annee: string; updatedAt: Date };

const contexteDossier = (userId: string, annee: string) => `dossier:${userId}:${annee}`;
const contexteComparaison = (userId: string, id: string) => `comparaison:${userId}:${id}`;

export const nomValide = (nom: unknown) => (typeof nom === "string" ? nom.trim().slice(0, NOM_MAX) : "");

// Dossier d'une saison. Jamais enregistrée, elle reprend le dossier de la saison la plus proche (`reprise`),
// que le navigateur enregistre aussitôt ; `vide` : l'utilisateur n'a encore aucun dossier.
export async function lireDossier(userId: string, annee: string) {
  const lignes = await db.select().from(dossier).where(eq(dossier.userId, userId));
  const depuis = saisonALire(lignes.map((l) => l.annee), annee);
  const ligne = lignes.find((l) => l.annee === depuis);
  if (!ligne) return { saisie: { ...vierge(), annee }, reprise: null, vide: true };
  // nettoyer : un dossier enregistré avant l'ajout d'une case la reçoit à sa valeur par défaut
  const saisie = { ...nettoyer(dechiffrer(ligne.donnees, contexteDossier(userId, ligne.annee))), annee };
  return { saisie, reprise: ligne.annee === annee ? null : ligne.annee, vide: false };
}

export async function enregistrerDossier(userId: string, annee: string, saisie: Saisie) {
  const donnees = chiffrer({ ...nettoyer(saisie), annee }, contexteDossier(userId, annee));
  await db.insert(dossier).values({ userId, annee, donnees })
    .onConflictDoUpdate({ target: [dossier.userId, dossier.annee], set: { donnees, updatedAt: new Date() } });
}

function lireLigne(userId: string, ligne: typeof comparaison.$inferSelect): Comparaison {
  const d = dechiffrer<DonneesComparaison>(ligne.donnees, contexteComparaison(userId, ligne.id));
  return { id: ligne.id, annee: ligne.annee, updatedAt: ligne.updatedAt, nom: d.nom, modifications: nettoyerPartiel(d.modifications) };
}

export async function listerComparaisons(userId: string, annee: string): Promise<Comparaison[]> {
  const lignes = await db.select().from(comparaison)
    .where(and(eq(comparaison.userId, userId), eq(comparaison.annee, annee)))
    .orderBy(asc(comparaison.createdAt));
  return lignes.map((l) => lireLigne(userId, l));
}

export async function lireComparaison(userId: string, id: string): Promise<Comparaison | null> {
  const [ligne] = await db.select().from(comparaison).where(and(eq(comparaison.id, id), eq(comparaison.userId, userId)));
  return ligne ? lireLigne(userId, ligne) : null;
}

// null : limite de la saison atteinte
export async function creerComparaison(userId: string, annee: string, nom: string, modifications: Saisie): Promise<string | null> {
  const [{ total }] = await db.select({ total: count() }).from(comparaison)
    .where(and(eq(comparaison.userId, userId), eq(comparaison.annee, annee)));
  if (total >= MAX_COMPARAISONS) return null;
  const id = randomUUID();
  const donnees: DonneesComparaison = { nom: nomValide(nom) || "Comparaison", modifications: nettoyerPartiel(modifications) };
  await db.insert(comparaison).values({ id, userId, annee, donnees: chiffrer(donnees, contexteComparaison(userId, id)) });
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

// Lignes d'avant les saisons (migration 0003, saison vide) : le dossier rejoint l'année choisie dans son formulaire,
// rechiffré pour sa saison, et ses comparaisons le suivent. Appelé au démarrage du serveur (instrumentation.ts).
// shortcut: inutile une fois le serveur démarré avec la migration 0003 ; à retirer à la prochaine version.
export async function rangerSansSaison() {
  const anciens = await db.select().from(dossier).where(eq(dossier.annee, ""));
  for (const l of anciens) {
    const s = dechiffrer<Saisie>(l.donnees, `dossier:${l.userId}`);
    const annee = saison(s.annee);
    await db.transaction(async (tx) => {
      await tx.update(dossier)
        .set({ annee, donnees: chiffrer({ ...nettoyer(s), annee }, contexteDossier(l.userId, annee)) })
        .where(and(eq(dossier.userId, l.userId), eq(dossier.annee, "")));
      await tx.update(comparaison).set({ annee }).where(and(eq(comparaison.userId, l.userId), eq(comparaison.annee, "")));
    });
  }
  // Comparaisons créées sans dossier : la saison par défaut, celle de leur dossier vierge
  await db.update(comparaison).set({ annee: saison(undefined) }).where(eq(comparaison.annee, ""));
}
