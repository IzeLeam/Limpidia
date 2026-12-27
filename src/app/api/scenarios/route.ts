import { lireRequete, reponse } from "@/features/auth/api-request";
import { aAcces } from "@/features/billing/billing";
import { MAX_COMPARAISONS, blocValide, creerComparaison } from "@/features/vault/queries";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function POST(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  const { id, donnees } = r.corps;
  if (typeof id !== "string" || !UUID.test(id) || !blocValide(donnees)) return reponse(400, "Requête invalide.");
  if (!(await aAcces(r.userId))) return reponse(402, "Passez à Plus pour créer une comparaison.");
  const resultat = await creerComparaison(r.userId, id, donnees);
  if (resultat === "limite") return reponse(409, `Limite de ${MAX_COMPARAISONS} comparaisons atteinte : supprimez-en une.`);
  if (resultat === "existe") return reponse(409, "Création impossible. Réessayez.");
  return Response.json({ id }, { status: 201 });
}
