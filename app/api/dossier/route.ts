import { lireRequete, reponse } from "@/lib/api";
import { enregistrerDossier } from "@/lib/dossiers";
import { nettoyer } from "@/lib/fiscal/formulaire";

export async function PUT(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  const { saisie } = r.corps;
  if (!saisie || typeof saisie !== "object") return reponse(400, "Dossier manquant.");
  await enregistrerDossier(r.userId, nettoyer(saisie));
  return reponse(204);
}
