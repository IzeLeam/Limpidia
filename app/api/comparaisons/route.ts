import { lireRequete, reponse } from "@/lib/api";
import { MAX_COMPARAISONS, creerComparaison } from "@/lib/dossiers";
import { ANNEES, nettoyerPartiel } from "@/lib/fiscal/formulaire";

export async function POST(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  const { annee } = r.corps;
  if (typeof annee !== "string" || !ANNEES.includes(annee)) return reponse(400, "Année inconnue.");
  const id = await creerComparaison(r.userId, annee, String(r.corps.nom ?? ""), nettoyerPartiel(r.corps.modifications));
  if (!id) return reponse(409, `Limite de ${MAX_COMPARAISONS} comparaisons atteinte pour cette année : supprimez-en une.`);
  return Response.json({ id }, { status: 201 });
}
