import { lireRequete, reponse } from "@/lib/api";
import { enregistrerDossier } from "@/lib/dossiers";
import { ANNEES, nettoyer } from "@/lib/fiscal/formulaire";

export async function PUT(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  const { saisie, annee } = r.corps;
  if (!saisie || typeof saisie !== "object") return reponse(400, "Dossier manquant.");
  if (typeof annee !== "string" || !ANNEES.includes(annee)) return reponse(400, "Année inconnue.");
  await enregistrerDossier(r.userId, annee, nettoyer(saisie));
  return reponse(204);
}
