import { lireRequete, reponse } from "@/features/auth/api-request";
import { blocValide, modifierComparaison, supprimerComparaison } from "@/features/vault/queries";

export async function PATCH(req: Request, ctx: RouteContext<"/api/scenarios/[id]">) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  const { id } = await ctx.params;
  if (!blocValide(r.corps.donnees)) return reponse(400, "Requête invalide.");
  return (await modifierComparaison(r.userId, id, r.corps.donnees)) ? reponse(204) : reponse(404, "Comparaison introuvable.");
}

export async function DELETE(req: Request, ctx: RouteContext<"/api/scenarios/[id]">) {
  const r = await lireRequete(req);
  if (r instanceof Response) return r;
  const { id } = await ctx.params;
  return (await supprimerComparaison(r.userId, id)) ? reponse(204) : reponse(404, "Comparaison introuvable.");
}
