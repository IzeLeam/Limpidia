import { lireRequete, reponse } from "@/features/auth/api-request";
import { paiementActif, seRetracter } from "@/features/billing/billing";

// Le membre renonce à son achat : noté, confirmé par e-mail et remboursé
export async function POST(req: Request) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  if (!paiementActif) return reponse(404);
  const fait = await seRetracter(r.userId);
  return fait ? Response.json(fait) : reponse(409, "Aucun achat à annuler, ou le délai est passé.");
}
