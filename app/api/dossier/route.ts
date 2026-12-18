import { lireRequete, reponse } from "@/lib/api";
import { blocValide, enregistrerDossier } from "@/lib/dossiers";

export async function PUT(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  if (!blocValide(r.corps.donnees)) return reponse(400, "Dossier manquant.");
  await enregistrerDossier(r.userId, r.corps.donnees);
  return reponse(204);
}
