import { lireRequete, reponse } from "@/lib/api";
import { MAX_COMPARAISONS, creerComparaison } from "@/lib/dossiers";
import { nettoyerPartiel } from "@/lib/fiscal/formulaire";

export async function POST(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  const id = await creerComparaison(r.userId, String(r.corps.nom ?? ""), nettoyerPartiel(r.corps.modifications));
  if (!id) return reponse(409, `Limite de ${MAX_COMPARAISONS} comparaisons atteinte : supprimez-en une.`);
  return Response.json({ id }, { status: 201 });
}
